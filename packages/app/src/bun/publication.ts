/** Keep the reviewed files until the author confirms or discards this one version. */
import { createHash } from "node:crypto";
import { createReadStream, rmSync } from "node:fs";
import { chmod, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildPublic, type Logger } from "webette";
import { ClientError, connect, validDestination, type Destination, type Transfer } from "./sftp";

type Manifest = {
  version: 1;
  id: string;
  previous: string | null;
  files: Record<string, string>;
};

export type ReviewRequest = Destination & { root: string; action: "publish" | "restore" };
export type Review = {
  token: string;
  added: number;
  changed: number;
  removed: number;
  examples: string[];
};
type Problem = ClientError["reason"] | "destination" | "build" | "previous" | "busy" |
  "changed" | "transfer" | "verify" | "unchanged" | "expired";
export type PublicationResult<T> = { ok: true; data: T } | { ok: false; reason: Problem };

const maxManifest = 16 * 1024 * 1024;

function validId(id: string) {
  return typeof id === "string" && (id === "initial" ||
    /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id));
}

async function readManifest(file: string): Promise<Manifest> {
  const local = Bun.file(file);
  if (!local.size || local.size > maxManifest) throw new Error("Missing or oversized manifest");
  const data = await local.json() as Manifest;
  if (data.version !== 1 || !validId(data.id) ||
      (data.previous !== null && (!validId(data.previous) || data.previous === data.id)) ||
      !data.files || typeof data.files !== "object" || Array.isArray(data.files) ||
      Object.entries(data.files).some(([name, hash]) =>
        !name || /[\x00-\x1f]/.test(name) || typeof hash !== "string" || !/^[a-f0-9]{64}$/.test(hash)) ||
      (data.id === "initial" ? data.previous !== null || Object.keys(data.files).length :
        !Object.hasOwn(data.files, "index.html"))) {
    throw new Error("Invalid manifest");
  }
  return data;
}

async function inventory(root: string, step: "prepare" | "verify") {
  const entries: [string, string][] = [];
  // OpenSSH copies local modes. Only the new visitor tree inside the
  // private staging folder needs to be readable by the web server.
  const setModes = step === "prepare" && process.platform !== "win32";
  async function visit(dir: string, prefix: string) {
    if (setModes) await chmod(dir, 0o755);
    for (const file of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, file.name);
      const name = prefix + file.name;
      if (file.isDirectory()) await visit(path, name + "/");
      else if (file.isFile()) {
        if (setModes) await chmod(path, 0o644);
        const hash = createHash("sha256");
        for await (const chunk of createReadStream(path)) hash.update(chunk);
        entries.push([name, hash.digest("hex")]);
      } else throw new Error("Unexpected file in prepared version");
    }
  }
  await visit(root, "");
  return Object.fromEntries(entries);
}

function changes(before: Manifest, after: Manifest) {
  const added = Object.keys(after.files).filter(file => !Object.hasOwn(before.files, file));
  const removed = Object.keys(before.files).filter(file => !Object.hasOwn(after.files, file));
  const changed = Object.keys(after.files).filter(file =>
    Object.hasOwn(before.files, file) && before.files[file] !== after.files[file]);
  const examples = (sign: string, files: string[]) => files.slice(0, 4).map(file => sign + " " + file.slice(0, 180));
  return {
    added: added.length, changed: changed.length, removed: removed.length,
    examples: [...examples("−", removed), ...examples("+", added), ...examples("~", changed)],
  };
}

type Pending = {
  token: string;
  action: ReviewRequest["action"];
  dir: string;
  send: Transfer;
  before: Manifest;
  after: Manifest;
};

export function publisher(logger: Logger, open = connect) {
  let pending: Pending | undefined;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let busy = false;

  function discard(token?: string) {
    if (!pending || (token !== undefined && token !== pending.token)) return;
    clearTimeout(timeout);
    const dir = pending.dir;
    pending = undefined;
    rmSync(dir, { force: true, recursive: true, maxRetries: 2 });
  }

  async function review(request: ReviewRequest): Promise<PublicationResult<Review>> {
    if (busy) return { ok: false, reason: "busy" };
    const { action, root, alias, domain } = request;
    if (!validDestination({ alias, domain }) || !["publish", "restore"].includes(action)) {
      return { ok: false, reason: "destination" };
    }
    busy = true;
    let dir: string | undefined;
    let reason: Problem = "build";
    try {
      discard();
      dir = await mkdtemp(join(tmpdir(), "webette-host-"));
      reason = "connect";
      const send = await open({ alias, domain }, dir);
      await send(["get current/manifest.json active.json"]);
      const before = await readManifest(join(dir, "active.json"));
      let after: Manifest;
      if (action === "restore") {
        if (!before.previous || before.previous === "initial") return { ok: false, reason: "previous" };
        await send(["get releases/" + before.previous + "/manifest.json previous.json"]);
        after = await readManifest(join(dir, "previous.json"));
        if (after.id !== before.previous) return { ok: false, reason: "previous" };
      } else {
        reason = "build";
        const site = join(dir, "site");
        await buildPublic(root, site, logger);
        after = { version: 1, id: crypto.randomUUID(), previous: before.id, files: await inventory(site, "prepare") };
        const path = join(dir, "manifest.json");
        await Bun.write(path, JSON.stringify(after));
        await readManifest(path);
      }
      const diff = changes(before, after);
      if (!diff.examples.length) return { ok: false, reason: "unchanged" };
      const token = crypto.randomUUID();
      pending = { dir, action, send, token, before, after };
      timeout = setTimeout(() => discard(token), 10 * 60_000);
      timeout.unref();
      return { ok: true, data: { token, ...diff } };
    } catch (error) {
      return { ok: false, reason: error instanceof ClientError ? error.reason : reason };
    } finally {
      busy = false;
      if (dir && !pending) await rm(dir, { force: true, recursive: true });
    }
  }

  async function confirm(token: string): Promise<PublicationResult<{ unlocked: boolean }>> {
    if (busy) return { ok: false, reason: "busy" };
    if (!pending || token !== pending.token) return { ok: false, reason: "expired" };
    const { action, dir, send, before, after } = pending;
    pending = undefined;
    clearTimeout(timeout);
    busy = true;
    let locked = false;
    let reason: Problem = "changed";
    const result = { unlocked: true };
    try {
      const release = "releases/" + after.id;
      if (action === "publish") {
        const diff = changes(after, { ...after, files: await inventory(join(dir, "site"), "verify") });
        if (diff.examples.length) return { ok: false, reason };
        await Bun.write(join(dir, "manifest.json"), JSON.stringify(after));
      }
      reason = "busy";
      await send(["mkdir publish-lock"]);
      locked = true;
      reason = "changed";
      await send(["get current/manifest.json check.json"]);
      const current = await readManifest(join(dir, "check.json"));
      if (JSON.stringify(current) !== JSON.stringify(before)) return { ok: false, reason };

      if (action === "publish") {
        reason = "transfer";
        await send(["mkdir " + release, "put -R site " + release + "/site", "put manifest.json " + release + "/manifest.json"]);
      }
      await send(["ls " + release + "/site/index.html", "get " + release + "/manifest.json ready.json"]);
      const ready = await readManifest(join(dir, "ready.json"));
      if (JSON.stringify(ready) !== JSON.stringify(after)) return { ok: false, reason };

      // OpenSSH's POSIX rename replaces the link in one step. Never unlink the live version.
      reason = "verify";
      const link = "next-" + crypto.randomUUID();
      await send(["ln -s " + release + " " + link, "rename " + link + " current", "get current/manifest.json live.json"]);
      const live = await readManifest(join(dir, "live.json"));
      if (JSON.stringify(live) !== JSON.stringify(after)) return { ok: false, reason };
      return { ok: true, data: result };
    } catch {
      return { ok: false, reason };
    } finally {
      if (locked) {
        try { await send(["rmdir publish-lock"]); }
        catch { result.unlocked = false; }
      }
      busy = false;
      await rm(dir, { force: true, recursive: true });
    }
  }

  return { review, confirm, discard };
}
