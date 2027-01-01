/**
 * Local API: who may call it, and logs. The polling endpoint and the live
 * stream must tell the same story, with the same cursors.
 */

import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { appendFileSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";

import { getEnv } from "../config/env";
import { testSite } from "./test-site";
import { Logger } from "../logging/logger";
import { isLocalCaller, startApiServer, type ApiHandle } from "./api";

interface StreamEvent {
  event: string;
  id?: number;
  data: unknown;
}

let api: ApiHandle;
let site: string;
let logPath: string;
let base: string;
const opened: AbortController[] = [];

beforeEach(async () => {
  const { env } = await getEnv();
  site = mkdtempSync(path.join(tmpdir(), "webette-api-"));
  logPath = path.join(site, env.logging.dirName, "logs.jsonl");
  api = await startApiServer(
    { port: 0 },
    new Logger({ scope: "test", locale: "en", minLevel: "error" })
  );
  base = `http://127.0.0.1:${api.port}`;
});

afterEach(async () => {
  for (const controller of opened.splice(0)) controller.abort();
  await api.stop();
  rmSync(site, { recursive: true, force: true });
});

async function buildSite(): Promise<void> {
  const res = await fetch(`${base}/build`, {
    method: "POST",
    body: JSON.stringify({ rootDir: site }),
  });
  expect(res.status).toBe(200);
}

async function pollLogs(since = 0) {
  const res = await fetch(`${base}/logs?since=${since}`);
  const json = (await res.json()) as {
    data: { entries: unknown[]; cursor: number; reset: boolean };
  };
  return json.data;
}

function writeEntry(message: string, complete = true): void {
  appendFileSync(logPath, JSON.stringify({ message }) + (complete ? "\n" : ""));
}

/** Opens the stream and returns a reader that waits for the next events. */
async function openStream(query = "", headers: Record<string, string> = {}) {
  const controller = new AbortController();
  opened.push(controller);
  const res = await fetch(`${base}/logs/stream${query}`, {
    headers,
    signal: controller.signal,
  });
  expect(res.status).toBe(200);
  expect(res.headers.get("content-type")).toBe("text/event-stream");

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const pending: StreamEvent[] = [];

  async function next(count: number): Promise<StreamEvent[]> {
    while (pending.length < count) {
      const { value, done } = await reader.read();
      if (done) throw new Error("stream closed");
      buffer += decoder.decode(value, { stream: true });
      let end: number;
      while ((end = buffer.indexOf("\n\n")) !== -1) {
        const block = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        const field = (name: string) =>
          block.split("\n").find((line) => line.startsWith(`${name}: `))?.slice(name.length + 2);
        const data = field("data");
        if (data === undefined) continue; // comment line
        const id = field("id");
        pending.push({
          event: field("event") ?? "message",
          id: id === undefined ? undefined : Number(id),
          data: JSON.parse(data),
        });
      }
    }
    return pending.splice(0, count);
  }

  return { next };
}

describe("GET /logs", () => {
  test("needs an active site", async () => {
    const res = await fetch(`${base}/logs`);
    expect(res.status).toBe(409);
    expect(((await res.json()) as { code: string }).code).toBe("no_active_site");
  });

  test("returns the entries written since the cursor", async () => {
    await buildSite();
    const first = await pollLogs();
    expect(first.entries.length).toBeGreaterThan(0);

    writeEntry("one");
    writeEntry("half", false);
    const second = await pollLogs(first.cursor);
    expect(second.entries).toEqual([{ message: "one" }]);

    appendFileSync(logPath, "\n");
    const third = await pollLogs(second.cursor);
    expect(third.entries).toEqual([{ message: "half" }]);
  });
});

describe("GET /logs/stream", () => {
  test("rejects a cursor that is not a byte offset", async () => {
    const res = await fetch(`${base}/logs/stream?since=abc`);
    expect(res.status).toBe(400);
    expect(((await res.json()) as { code: string }).code).toBe("invalid_cursor");
  });

  test("sends only what is written after the connection", async () => {
    await buildSite();
    const { cursor } = await pollLogs();
    const stream = await openStream();

    writeEntry("one");
    writeEntry("two");
    const events = await stream.next(2);
    expect(events.map((e) => e.event)).toEqual(["log", "log"]);
    expect(events.map((e) => e.data)).toEqual([{ message: "one" }, { message: "two" }]);

    // Ids are polling cursors: resuming from the first one gives the second entry.
    expect(events[0]!.id).toBeGreaterThan(cursor);
    expect((await pollLogs(events[0]!.id)).entries).toEqual([{ message: "two" }]);
    expect(events[1]!.id).toBe((await pollLogs()).cursor);
  });

  test("waits for the end of a line before sending it", async () => {
    await buildSite();
    const stream = await openStream();

    writeEntry("half", false);
    writeEntry("whole");
    const [event] = await stream.next(1);
    expect(event!.data).toEqual({ raw: '{"message":"half"}{"message":"whole"}' });
  });

  test("replays from a cursor, given as a query or by EventSource", async () => {
    await buildSite();
    const all = await pollLogs();
    writeEntry("late");

    const fromStart = await openStream("?since=0");
    const replay = await fromStart.next(all.entries.length + 1);
    expect(replay.map((e) => e.data)).toEqual([...all.entries, { message: "late" }]);

    const resumed = await openStream("", { "Last-Event-ID": String(all.cursor) });
    expect((await resumed.next(1)).map((e) => e.data)).toEqual([{ message: "late" }]);
  });

  test("opened before any site is active, follows the first build", async () => {
    const stream = await openStream();
    await buildSite();

    const { entries } = await pollLogs();
    const events = await stream.next(entries.length);
    expect(events.map((e) => e.data)).toEqual(entries);
  });

  test("tells when another site becomes active", async () => {
    await buildSite();
    const stream = await openStream();

    const other = mkdtempSync(path.join(tmpdir(), "webette-api-"));
    try {
      await fetch(`${base}/build`, { method: "POST", body: JSON.stringify({ rootDir: other }) });
      const [event] = await stream.next(1);
      expect(event).toEqual({ event: "reset", id: undefined, data: { site: other } });
    } finally {
      rmSync(other, { recursive: true, force: true });
    }
  });

  test("ends when the API stops", async () => {
    const stream = await openStream();
    await api.stop();
    expect(stream.next(1)).rejects.toThrow();
  });
});

function request(headers: Record<string, string>): Request {
  return new Request("http://127.0.0.1:4177/status", { headers });
}

describe("local API caller check", () => {
  test("accepts local programs", () => {
    expect(isLocalCaller(request({ host: "127.0.0.1:4177" }))).toBe(true);
    expect(isLocalCaller(request({ host: "localhost:4177" }))).toBe(true);
    expect(isLocalCaller(request({ host: "[::1]:4177" }))).toBe(true);
  });

  test("refuses requests sent by web pages", () => {
    expect(
      isLocalCaller(
        request({ host: "127.0.0.1:4177", origin: "https://example.org" })
      )
    ).toBe(false);
  });

  test("refuses a foreign name pointed at this machine", () => {
    expect(isLocalCaller(request({ host: "example.org:4177" }))).toBe(false);
    expect(isLocalCaller(request({}))).toBe(false);
  });
});

const command = (name: string, rootDir: string, options?: unknown) =>
  fetch(`${base}/${name}`, { method: "POST", body: JSON.stringify({ rootDir, options }) });

test("the console gets counts for this render, including only the indexes it built", async () => {
  using fixture = testSite({
    "index/Welcome.md": "Home",
    "Posts/index/Intro.md": "Letters",
    "Posts/One/start.md": "Hello",
    "Posts/Two/start.md": "Soon",
    "Posts/Two/draft.webt": "",
  });
  const first = await (await command("build", fixture.root)).json();
  expect(first).toMatchObject({ data: { ok: true, report: { pages: 3, draftsSkipped: 1 } } });
  const second = await (await command("build", fixture.root, { generateIndex: false })).json();
  const result = { ok: true, report: { pages: 1, draftsSkipped: 1 } };
  expect(second).toMatchObject({ data: result });
  const status = await (await fetch(`${base}/status`)).json();
  expect(status).toMatchObject({ data: { lastBuild: result } });
});

test("a conflicting route names the address and the source on the console", async () => {
  using fixture = testSite({ "A/First/Text.md": "First", "B/Last/Text.md": "Last" });
  fixture.configure({ collections: { A: { route: "lake" }, B: { route: "lake" } } });
  const problem = { kind: "duplicateRoute", route: "/lake/", source: "B" };
  expect(await (await command("build", fixture.root)).json()).toMatchObject({ data: { ok: false, problem } });
  expect(await (await command("serve", fixture.root, { port: 0 })).json()).toMatchObject({
    code: "serve_start_failed", problem,
  });
});

test("the first preview and a build report the same actionable template problem", async () => {
  const missing = { kind: "missingTemplates", path: "templates" };
  expect(await (await command("serve", site)).json()).toMatchObject({ ok: false, problem: missing });
  expect(await (await command("build", site)).json()).toMatchObject({ data: { ok: false, problem: missing } });

  using fixture = testSite({
    "_templates/layout/index.hbs": "{{> caption}}",
    "_templates/partial/caption.hbs": "Title\n{{#if}}",
  });
  const template = path.join("_templates", "partial", "caption.hbs");
  const problem = { kind: "template", template, line: 2 };
  expect(await (await command("serve", fixture.root, { port: 0 })).json()).toMatchObject({
    code: "serve_start_failed", problem,
  });
  expect((await pollLogs()).entries.at(-1)).toMatchObject({
    messageKey: "build.failed", params: { template, line: 2, error: expect.stringContaining("Parse error") },
  });
  expect(await (await command("build", fixture.root)).json()).toMatchObject({ data: { ok: false, problem } });
  fixture.write(template, "All done");
  const fixed = await (await command("build", fixture.root)).json() as { data: object };
  expect(fixed.data).toMatchObject({ ok: true, errors: [] });
  expect(fixed.data).not.toHaveProperty("problem");
});

test("a busy preview port has its own remedy and leaves the other server alone", async () => {
  using fixture = testSite();
  const response = await command("serve", fixture.root, { port: api.port });
  expect(await response.json()).toMatchObject({
    code: "serve_start_failed", problem: { kind: "busyPort", port: api.port },
  });
  expect((await pollLogs()).entries.at(-1)).toMatchObject({ messageKey: "serve.portInUse" });
  expect((await command("serve", fixture.root, { port: 0 })).ok).toBeTrue();
  expect((await command("stop", fixture.root)).ok).toBeTrue();
});

describe("one output writer at a time", () => {
  test("a simultaneous start only creates one server and stop frees its port", async () => {
    using fixture = testSite({ "Notes/First/text.md": "Hello" });
    const requests = await Promise.all([0, 1, 2].map(() => command("serve", fixture.root, { port: 0 })));
    expect(requests.map(r => r.status).sort()).toEqual([200, 409, 409]);
    const data = (await requests.find(r => r.ok)!.json() as { data: { port: number } }).data;
    const url = `http://127.0.0.1:${data.port}/notes/first/`;
    expect(await (await fetch(url)).text()).toContain("Hello");
    expect((await command("build", fixture.root)).status).toBe(409);
    expect((await command("build", site)).status).toBe(409);
    expect((await command("stop", fixture.root)).status).toBe(200);
    await expect(fetch(url)).rejects.toThrow();
    expect((await command("build", fixture.root)).ok).toBeTrue();
  });

  test("switching sites clears the previous summary even when serve fails", async () => {
    using fixture = testSite();
    await command("build", fixture.root);
    expect((await command("serve", site, { port: 0 })).status).toBe(500);
    const result = await (await fetch(`${base}/status`)).json() as { data: object };
    expect(result.data).toMatchObject({ activeSite: site, serve: null, lastBuild: null });
    await buildSite();
  });

  test("only explicit options can share or serve drafts", async () => {
    for (const options of [null, [], { share: "false" }, { port: "0" }, { port: 65536 }, { liveReload: true }, { now: 0 }]) {
      expect((await command("serve", site, options)).status).toBe(400);
    }
    for (const options of [{ liveReload: true, includeDrafts: true }, { exportModel: {} }, { readContent: 0 }, { port: 0 }]) {
      expect((await command("build", site, options)).status).toBe(400);
    }
    expect((await fetch(`${base}/logs`)).status).toBe(409);
  });
});

test("byte offsets are whole, safe and unambiguous in both log endpoints", async () => {
  await buildSite();
  for (const value of ["", "2x", "2.5", "-1", "1e2", "9007199254740992"]) {
    for (const endpoint of ["logs", "logs/stream"]) {
      expect((await fetch(`${base}/${endpoint}?since=${value}`)).status).toBe(400);
    }
  }
});

test("a missing or invalid journal resets the cursor and reports an interrupted stream", async () => {
  await buildSite();
  const { cursor } = await pollLogs();
  rmSync(logPath);
  expect(await pollLogs(cursor)).toEqual({ cursor: 0, entries: [], reset: true });
  const reader = await openStream();
  symlinkSync(site, logPath, "junction");
  expect((await fetch(`${base}/logs`)).status).toBe(500);
  expect((await reader.next(1))[0]?.event).toBe("unavailable");
});

test("entry changes are reported once per successful render, not on failure", async () => {
  using fixture = testSite({ "Notes/First/text.md": "One" });
  await command("build", fixture.root);
  fixture.write("Notes/Second/text.md", "Two");
  await command("build", fixture.root);
  rmSync(path.join(fixture.root, "Notes/First"), { recursive: true });
  await command("build", fixture.root);
  fixture.write("_templates/layout/post.hbs", "{{#if}}");
  await command("build", fixture.root);
  const logs = (await pollLogs()).entries as { messageKey: string; params: object }[];
  expect(logs.filter(log => log.messageKey === "build.success").map(log => log.params)).toMatchObject([
    { first: true, added: 1, removed: 0, entries: 1 },
    { first: false, added: 1, removed: 0, entries: 2 },
    { first: false, added: 0, removed: 1, entries: 1 },
  ]);
  expect(logs.at(-1)).toMatchObject({
    messageKey: "build.failed",
    params: { template: path.join("_templates", "layout", "post.hbs"), line: 1 },
  });
});

test("switching between preview and publication never reports drafts as added or removed", async () => {
  using fixture = testSite({
    "Posts/One/start.md": "Hello",
    "Posts/Two/start.md": "Soon",
    "Posts/Two/draft.webt": "",
    "Hidden/start.md": "Later",
    "Hidden/draft.webt": "",
  });
  await command("build", fixture.root);
  await command("serve", fixture.root, { port: 0 });
  await command("stop", fixture.root);
  await command("build", fixture.root);
  const logs = (await pollLogs()).entries as { messageKey: string; params: object }[];
  expect(logs.filter(log => log.messageKey === "serve.rendered").map(log => log.params)).toMatchObject([
    { first: false, added: 0, removed: 0, entries: 1 },
  ]);
  expect(logs.filter(log => log.messageKey === "build.success").map(log => log.params)).toMatchObject([
    { first: true, added: 1, removed: 0, entries: 1 },
    { first: false, added: 0, removed: 0, entries: 1 },
  ]);
}, 15000);

test("the API reports finished paths, keeps Test separate, and never offers a model as the site", async () => {
  using fixture = testSite({ "Page/start.md": "First", "Draft/draft.webt": "", "Draft/text.md": "Secret" });
  fixture.tool({ build: { outputDirName: "out/site" } });
  const outputDir = path.join(fixture.root, "out/site");
  const finished = { ok: true, outputDir, exportDir: fixture.model, report: { pages: 2, draftsSkipped: 1 } };
  const status = async () => (await (await fetch(base + "/status")).json() as { data: { lastBuild: unknown } }).data;
  const build = async (options?: unknown) =>
    (await (await command("build", fixture.root, options)).json() as { data: { ok: boolean } }).data;
  expect(await build()).toMatchObject(finished);
  expect((await command("serve", fixture.root, { port: 0 })).ok).toBeTrue();
  expect((await status()).lastBuild).toMatchObject(finished);
  expect((await command("stop", fixture.root)).ok).toBeTrue();
  expect((await status()).lastBuild).toMatchObject(finished);
  fixture.write("Page/start.md", "Changed");
  for (const options of [{ exportModel: { only: true } }, { readContent: false }]) {
    const result = await build(options);
    expect(result).toMatchObject({
      ok: true, outputDir: null, exportDir: path.join(fixture.root, ".webette/export"),
      report: { pages: 0, draftsSkipped: 1 },
    });
    expect(await Bun.file(path.join(outputDir, "page/index.html")).text()).toContain("First");
  }
  fixture.write("_templates/layout/post.hbs", "{{#if}}");
  const failed = await build();
  expect(failed.ok).toBeFalse();
  expect(failed).not.toHaveProperty("outputDir");
  expect(failed).not.toHaveProperty("exportDir");
});

test("a failed final plugin action reports the plugin and leaves a complete local build", async () => {
  using fixture = testSite({
    "Page/start.md": "Here",
    "_plugins/sample/README.md": "**Name**: Sample\n**Version**: 1.0\n**Author**: Example\n**License**: MIT",
    "_plugins/sample/sample.js": 'export default { onBuilt() { throw new Error("Could not save receipt") } }',
  });
  fixture.configure({ plugins: { dir: "_plugins" } });
  const result = await (await command("build", fixture.root)).json();
  expect(result).toMatchObject({ data: {
    ok: false, problem: { kind: "afterBuild", pluginId: "sample" },
    errors: [expect.stringContaining("Could not save receipt")],
  } });
  expect(fixture.read("page/index.html")).toContain("Here");
  expect(fixture.readModel("root-entries/page.json")).toContain("Here");
  expect((await pollLogs()).entries.at(-1)).toMatchObject({ messageKey: "build.afterFailed" });
});
