/** Review and transfer real builds without connecting to a network host. */
import { expect, test } from "bun:test";
import { chmodSync, existsSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { testSite } from "../../../engine/src/core/test-site";
import { publisher, type ReviewRequest } from "./publication";
import { validDestination } from "./sftp";

const target = { alias: "test-machine", domain: "sample.test" };
const initial = { version: 1, id: "initial", previous: null, files: {} };

function folder() {
  const path = mkdtempSync(join(tmpdir(), "webette-remote-"));
  return { path, [Symbol.dispose]() { rmSync(path, { force: true, recursive: true }); } };
}

test("refuse missing, legacy, changed and incomplete builds before even opening SSH", async () => {
  using site = testSite({ "Notes/First/text.md": "Hello" });
  let opened = 0;
  const host = publisher(async () => { opened++; throw new Error("Unexpected connection"); });
  const denied = async () => {
    expect(await host.review({ ...target, root: site.root, action: "publish" })).toEqual({ ok: false, reason: "build" });
    expect(opened).toBe(0);
  };
  await denied();
  site.write("_public/index.html", "<script data-webette-preview></script>");
  site.write("_public/_model/site.json", "{}");
  site.write("_public/draft/index.html", "An old preview");
  await denied();
  await site.build({ exportModel: { only: true } });
  await denied();
  await site.build({ generateIndex: false });
  await denied();
  await site.build();
  site.write("_public/notes/first/index.html", "Edited outside webette");
  await denied();
  await site.build();
  site.write("_public/extra.html", "An unreviewed page");
  await denied();
  await site.build();
  site.write("_public/.env", "private");
  await denied();
  await site.build();
  rmSync(join(site.output, "sitemap.xml"));
  await denied();
  await site.build();
  site.write(".webette/build/files.json", "{");
  await denied();
});

test("review reads the configured build without running the site again", async () => {
  using site = testSite({ "Page/text.md": "Built" });
  site.tool({ build: { outputDirName: "out/visitors" }, logging: { dirName: "private/data" } });
  await site.build();
  site.write("out/visitors/.DS_Store", "Local metadata");
  site.write("out/visitors/page/Thumbs.db", "Local metadata");
  site.write("out/visitors/page/desktop.ini", "Local metadata");
  site.write("Page/text.md", "Never built");
  site.write("webette.config.ts", 'throw new Error("Do not load the site during a review")');
  let dir = "";
  const host = publisher(async (_, work) => async () => {
    dir = work;
    await Bun.write(join(work, "active.json"), JSON.stringify(initial));
  });
  const request: ReviewRequest = { ...target, root: site.root, action: "publish" };
  try {
    expect(await host.review(request)).toMatchObject({ ok: true, data: { output: "out/visitors" } });
    expect(readFileSync(join(dir, "site/page/index.html"), "utf8")).toContain("Built");
    expect(readFileSync(join(dir, "site/page/index.html"), "utf8")).not.toContain("Never built");
    expect(existsSync(join(dir, "site/_model"))).toBeFalse();
    expect(existsSync(join(dir, "site/private"))).toBeFalse();
    expect(existsSync(join(dir, "site/.DS_Store"))).toBeFalse();
    expect(readdirSync(join(dir, "site/page"))).toEqual(["index.html"]);
  } finally {
    host.discard();
  }
  expect(existsSync(dir)).toBeFalse();
});

test("use a literal SSH alias and one domain, never a path, option or batch command", () => {
  expect(validDestination(target)).toBe(true);
  for (const alias of ["", "bob@host", "-Fconfig", "my host", "machine\nquit", "../alias", "a".repeat(64)]) {
    expect(validDestination({ ...target, alias })).toBe(false);
  }
  for (const domain of ["", "one", "../other", "x.test/a", "a..b", "a.b-", ".test", "*.test", "x.test\nquit", "x".repeat(64) + ".test"]) {
    expect(validDestination({ ...target, domain })).toBe(false);
  }
});

test("a server response cannot supply the next batch command", async () => {
  const commands: string[] = [];
  const host = publisher(async (_, dir) => async batch => {
    commands.push(...batch);
    await Bun.write(join(dir, "active.json"), JSON.stringify({
      ...initial, id: crypto.randomUUID(), previous: "bad\nquit", files: { "index.html": "a".repeat(64) },
    }));
  });
  const result = await host.review({ ...target, root: "", action: "restore" });
  expect(result).toEqual({ ok: false, reason: "connect" });
  expect(commands).toEqual(["get current/manifest.json active.json"]);
});

test.skipIf(process.platform === "win32")("only the staged visitor files get public read permissions", async () => {
  const asset = "assets/Photos/portrait.jpg";
  using site = testSite({ ["_templates/" + asset]: "Portrait" });
  site.configure({ templates: { root: "_templates", assets: { dir: "assets", publicBase: "/assets" } } });
  const source = join(site.root, "_templates", asset);
  chmodSync(source, 0o600);
  await site.build();
  let dir = "";
  const host = publisher(async (_, cwd) => async () => {
    dir = cwd;
    await Bun.write(join(cwd, "active.json"), JSON.stringify(initial));
  });
  const mode = (file: string) => statSync(file).mode & 0o777;
  try {
    const result = await host.review({ ...target, root: site.root, action: "publish" });
    expect(result.ok).toBeTrue();
    expect(mode(dir)).toBe(0o700);
    expect(mode(join(dir, "site"))).toBe(0o755);
    expect(mode(join(dir, "site/assets/Photos"))).toBe(0o755);
    expect(mode(join(dir, "site", asset))).toBe(0o644);
    expect(mode(source)).toBe(0o600);
  } finally {
    host.discard();
  }
});

test("confirmation is single-use, checks both versions again and only releases our own lock", async () => {
  using site = testSite({ "Notes/First/text.md": "Hello" });
  await site.build();
  const request: ReviewRequest = { ...target, root: site.root, action: "publish" };
  let dir = "";
  let failure: "busy" | "changed" | "transfer" = "busy";
  let commands: string[] = [];
  const host = publisher(async (_, work) => {
    dir = work;
    return async batch => {
      commands.push(...batch);
      if (batch.includes("get current/manifest.json active.json")) await Bun.write(join(dir, "active.json"), JSON.stringify(initial));
      if (batch.includes("mkdir publish-lock") && failure === "busy") throw new Error("Already locked");
      if (batch.includes("get current/manifest.json check.json")) {
        const updated = { ...initial, id: crypto.randomUUID(), files: { "index.html": "0".repeat(64) } };
        await Bun.write(join(dir, "check.json"), JSON.stringify(failure === "changed" ? updated : initial));
      }
      if (batch.some(command => command.startsWith("put "))) throw new Error("Connection interrupted");
    };
  });

  async function review() {
    commands = [];
    const result = await host.review(request);
    if (!result.ok) throw new Error(result.reason);
    expect(commands).toEqual(["get current/manifest.json active.json"]);
    expect(result.data.added).toBeGreaterThan(0);
    return result.data.token;
  }
  const token = await review();
  expect(await host.confirm("not reviewed")).toEqual({ ok: false, reason: "expired" });
  host.discard(token);
  expect(existsSync(dir)).toBe(false);
  expect(await host.confirm(token)).toEqual({ ok: false, reason: "expired" });

  const modified = await review();
  writeFileSync(join(dir, "site/index.html"), "Edited after review");
  expect(await host.confirm(modified)).toEqual({ ok: false, reason: "changed" });
  expect(commands).toHaveLength(1);
  for (failure of ["busy", "changed", "transfer"] as const) {
    const next = await review();
    expect(await host.confirm(next)).toEqual({ ok: false, reason: failure });
    expect(commands.includes("rmdir publish-lock")).toBe(failure !== "busy");
    expect(commands.some(command => command.startsWith("rename "))).toBe(false);
    expect(await host.confirm(next)).toEqual({ ok: false, reason: "expired" });
    expect(existsSync(dir)).toBe(false);
  }
});

// OpenSSH's -D runs a local server over pipes. Exercise its actual batch
// syntax, directory copies and link replacement wherever it is installed.
const client = Bun.which("sftp");
const server = client && [
  "/usr/lib/ssh/sftp-server", "/usr/lib/openssh/sftp-server", "/usr/libexec/sftp-server",
  resolve(realpathSync(client), "../../libexec/sftp-server"),
].find(existsSync);

test.skipIf(!client || !server || process.getuid?.() === 0)("OpenSSH publishes and restores complete folders", async () => {
  using site = testSite({
    "Posts/One/start.md": "First version", "Posts/Hidden/draft.webt": "", "Posts/Hidden/text.md": "A draft",
    "_templates/assets/Café au lait/notes.txt": "Public",
  });
  site.configure({ site: { publicModel: true }, templates: { root: "_templates", assets: { dir: "assets", publicBase: "/assets" } } });
  using remote = folder();
  const init = (domain: string) => Bun.spawnSync(["sh", resolve(import.meta.dir, "../../../../scripts/init-host.sh"), domain], {
    cwd: remote.path, stdout: "ignore", stderr: "ignore",
  }).success;
  expect(init("../unrelated")).toBe(false);
  expect(init(target.domain)).toBe(true);
  expect(init(target.domain)).toBe(false);
  const base = join(remote.path, "sites", target.domain);
  const current = () => readlinkSync(join(base, "current"));
  const text = () => readFileSync(join(base, "current/site/posts/one/index.html"), "utf8");
  const host = publisher(async (_, cwd) => async commands => {
    const input = ["cd ../" + basename(remote.path) + "/sites/" + target.domain, ...commands, ""].join("\n");
    const process = Bun.spawn([client!, "-D", server!, "-b", "-"], { cwd, stdin: new Blob([input]), stdout: "ignore" });
    if (await process.exited !== 0) throw new Error("Transfer failed");
  });
  async function review(action: ReviewRequest["action"]) {
    const result = await host.review({ ...target, action, root: site.root });
    if (!result.ok) throw new Error(result.reason);
    return result.data.token;
  }
  await site.build({ writeHtaccess: true });
  const first = await review("publish");
  expect(readdirSync(join(base, "releases"))).toEqual(["initial"]);
  expect((await host.confirm(first)).ok).toBe(true);
  const a = current();
  expect(text()).toContain("First version");
  expect(existsSync(join(base, "current/site/posts/hidden"))).toBe(false);
  expect(existsSync(join(base, "current/site/assets/Café au lait/notes.txt"))).toBe(true);
  expect(await host.review({ ...target, root: site.root, action: "publish" })).toEqual({ ok: false, reason: "unchanged" });
  expect(existsSync(join(base, "current/site/.htaccess"))).toBe(true);
  expect(existsSync(join(base, "current/site/_model"))).toBe(false);
  const shared = join(base, "current/site/webette.json");
  const original = site.read("webette.json");
  expect(readFileSync(shared, "utf8")).toBe(original);
  expect(original).not.toMatch(/hidden|A draft/i);
  site.write("Posts/One/start.md", "Second version");
  site.write("webette.settings.json", '{"site":{"publicModel":false}}');
  await site.build();
  const second = await review("publish");
  // A new build during review cannot replace the files the author checked.
  site.write("Posts/One/start.md", "A later edit");
  await site.build();
  expect((await host.confirm(second)).ok).toBe(true);
  const b = current();
  expect(text()).toContain("Second version");
  expect(existsSync(shared)).toBe(false);
  expect(site.read("posts/one/index.html")).toContain("A later edit");
  rmSync(site.output, { recursive: true });
  expect((await host.confirm(await review("restore"))).ok).toBe(true);
  expect(current()).toBe(a);
  expect(readFileSync(shared, "utf8")).toBe(original);
  expect(text()).toContain("First version");
  expect(existsSync(join(base, b, "site/index.html"))).toBe(true);
  expect(existsSync(join(base, "publish-lock"))).toBe(false);
});
