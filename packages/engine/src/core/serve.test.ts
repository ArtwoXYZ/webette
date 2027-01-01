/** Run the preview against a temporary site. No network sharing or fixed ports. */
import { expect, test } from "bun:test";
import { existsSync, readdirSync, mkdirSync, renameSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { serve } from "./serve";
import { testLogger, testSite } from "./test-site";

const files = {
  "Notes/Hello/start.md": "First post",
  "Notes/Later/draft.webt": "",
  "Notes/Later/article.md": "Not yet",
};
const options = { verbose: false, port: 0 };
const sessions = (root: string, journal = ".webette") =>
  readdirSync(join(root, journal)).filter(name => name.startsWith("preview-"));

test("the preview can serve the public model without publishing its drafts or changing the last build", async () => {
  using site = testSite({ ...files, "_templates/layout/post.hbs": '<article data-webette-text>{{#each blocks}}{{{content.html}}}{{/each}}</article>' });
  site.configure({ site: { publicModel: true } });
  await site.build();
  const built = site.read("webette.json");
  site.write("Notes/Hello/start.md", "Preview edit");
  const handle = await serve(site.root, options, testLogger);
  try {
    const get = (route: string) => fetch(`http://127.0.0.1:${handle.port}${route}`);
    const response = await get("/webette.json");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    const json = await response.text();
    expect(json).toContain("Preview edit");
    expect(json).not.toMatch(/Not yet|Later|__webette-version/);
    expect(await (await get("/notes/later/")).text()).toContain("Not yet");
    expect((await get("/.webette/build/model/site.json")).status).toBe(404);
    expect((await get("/_model/site.json")).status).toBe(404);
  } finally {
    await handle.stop();
  }
  expect(site.read("webette.json")).toBe(built);
});

test("serve reports the actual port, decodes assets, hides the working model and returns real 404s", async () => {
  using site = testSite(files);
  const handle = await serve(site.root, options, testLogger);
  try {
    expect(handle.port).toBeGreaterThan(0);
    const get = (route: string, method = "GET") => fetch(`http://127.0.0.1:${handle.port}${route}`, { method });
    expect(await (await get("/")).text()).toContain("__webette-version");
    expect(await (await get("/notes/hello/")).text()).toContain("First post");
    expect(await (await get("/notes/later/")).text()).toContain("Not yet");
    expect(existsSync(site.output)).toBeFalse();
    expect(sessions(site.root)).toHaveLength(1);
    const dir = join(".webette", sessions(site.root)[0]!, "site");
    site.write(join(dir, "Été en ville.txt"), "été");
    expect(await (await get("/%C3%89t%C3%A9%20en%20ville.txt")).text()).toBe("été");
    expect((await get("/", "POST")).status).toBe(405);
    expect(await (await get("/", "HEAD")).text()).toBe("");
    expect((await get("/%zz")).status).toBe(400);
    mkdirSync(join(site.root, dir, "empty"));
    for (const route of ["/empty/", "/missing", "/webette.json", "/_model/site.json", "/%5fmodel/site.json", "/nginx.conf", "/.htaccess"]) {
      expect((await get(route)).status, route).toBe(404);
    }
    expect(await (await get("/missing")).text()).toContain("Page missing");
    if (process.platform !== "win32") {
      symlinkSync(join(site.root, "webette.config.ts"), join(site.root, dir, "private.txt"));
      expect((await get("/private.txt")).status).toBe(404);
    }
  } finally {
    await Promise.all([handle.stop(), handle.stop()]);
  }
  expect(sessions(site.root)).toEqual([]);
  expect(existsSync(site.output)).toBeFalse();
});

test("serve can exclude drafts and recovers after an invalid edit without a rebuild loop", async () => {
  using site = testSite(files);
  site.tool({ serve: { watcherDebounceMs: 40 } });
  const handle = await serve(site.root, { ...options, includeDrafts: false }, testLogger);
  const get = (route: string) => fetch(`http://127.0.0.1:${handle.port}${route}`);
  const version = async () => (await get("/__webette-version")).text();
  const waitForSave = async (before: string) => {
    const until = Date.now() + 4000;
    while (Date.now() < until) {
      await Bun.sleep(35);
      const current = await version();
      if (current === before) continue;
      // Windows can report the files and their parent folder in separate batches.
      await Bun.sleep(200);
      if (await version() === current) return current;
    }
    throw new Error("The preview did not settle after a save");
  };
  try {
    expect((await get("/notes/later/")).status).toBe(404);
    const initial = await version();
    site.write("webette.config.ts", "export default {");
    await Bun.sleep(240);
    expect(await version()).toBe(initial);
    expect(await (await get("/notes/hello/")).text()).toContain("First post");
    site.configure({ site: { title: "Fixed title" } });
    site.write("Notes/Hello/start.md", "Edited post");
    const edited = await waitForSave(initial);
    const html = await (await get("/notes/hello/")).text();
    expect(html).toContain("Edited post");
    expect(html).toContain("Fixed title");

    renameSync(join(site.root, "Notes/Hello"), join(site.root, "Notes/Goodbye"));
    const renamed = await waitForSave(edited);
    expect((await get("/notes/hello/")).status).toBe(404);
    expect((await get("/notes/goodbye/")).status).toBe(200);
    rmSync(join(site.root, "Notes/Goodbye"), { recursive: true });
    const removed = await waitForSave(renamed);
    expect((await get("/notes/goodbye/")).status).toBe(404);
    // Neither the preview's own files nor a separate build should trigger a reload.
    site.write(join(".webette", sessions(site.root)[0]!, "model", "local.txt"), "Private");
    site.write("_public/generated.txt", "Built");
    await Bun.sleep(300);
    expect(await version()).toBe(removed);
  } finally {
    await handle.stop();
  }
}, 16000);

test("a page sees its own next save and detaches when its preview stops or a port changes hands", async () => {
  using first = testSite({ "Home/text.md": "The __webette-version route" });
  using second = testSite({ "Home/text.md": "Other site" });
  first.tool({ serve: { watcherDebounceMs: 30, liveReloadIntervalMs: 10000 } });
  const a = await serve(first.root, options, testLogger);
  const base = `http://127.0.0.1:${a.port}`;
  const read = async () => (await fetch(`${base}/home/`)).text();
  const stamp = (html: string) => html.match(/data-webette-preview="([^"]+)"/)?.[1];
  const watch = (id: string) => fetch(`${base}/__webette-version?watch=${encodeURIComponent(id)}`, {
    signal: AbortSignal.timeout(4000),
  });
  let current: string;
  try {
    const page = await read();
    const initial = stamp(page)!;
    expect(initial).toBeTruthy();
    expect(page.match(/<script data-webette-preview/g)).toHaveLength(1);
    expect(existsSync(first.output)).toBeFalse();
    const checking = watch(initial);
    first.write("Home/text.md", "Café de l’été");
    current = await (await checking).text();
    expect(current).not.toBe(initial);
    const changed = await read();
    expect(changed).toContain("Café de l’été");
    expect(stamp(changed)).toBe(current);
    // A save between the HTML request and the first check must reach that tab too.
    expect(await (await watch(initial)).text()).toBe(current);

    const tabs = [watch(current), watch(current)];
    await Bun.sleep(70);
    await a.stop();
    for (const response of await Promise.all(tabs)) expect(await response.text()).toBe("stopped");
  } finally {
    await a.stop();
  }

  const b = await serve(second.root, { ...options, port: a.port }, testLogger);
  try {
    expect(await (await watch(current)).text()).toBe("stopped");
    const other = await read();
    expect(other).toContain("Other site");
    expect(stamp(other)).not.toBe(current);
  } finally {
    await b.stop();
  }
  await first.build();
  expect(first.read("home/index.html")).not.toContain("data-webette-preview");
}, 12000);

test("failed starts, reloads and Stop leave a custom build and its history unchanged", async () => {
  using site = testSite(files);
  const output = "out/site";
  const journal = ".local/data";
  site.tool({ build: { outputDirName: output, overwrite: "none" }, logging: { dirName: journal }, serve: { watcherDebounceMs: 40 } });
  const result = await site.build();
  const published = join(site.root, output);
  const receipt = join(site.root, journal, "build/files.json");
  const targets = [join(published, "notes/hello/index.html"), join(result.exportDir, "site.json"), receipt];
  const snapshot = () => Promise.all(targets.map(async path => {
    const file = Bun.file(path);
    return { text: await file.text(), time: file.lastModified };
  }));
  const before = await snapshot();
  const assertUnchanged = async () => {
    expect(await snapshot()).toEqual(before);
    expect(existsSync(join(published, "notes/later"))).toBeFalse();
    expect(existsSync(site.output)).toBeFalse();
  };

  site.write("_templates/layout/post.hbs", "{{#if}}");
  await expect(serve(site.root, options, testLogger)).rejects.toThrow();
  expect(sessions(site.root, journal)).toEqual([]);
  await assertUnchanged();
  site.write("_templates/layout/post.hbs", "{{#each blocks}}{{{content.html}}}{{/each}}");
  const handle = await serve(site.root, options, testLogger);
  try {
    const get = async (route: string) => (await fetch(`http://127.0.0.1:${handle.port}/${route}`)).text();
    expect(await get("notes/later/")).toContain("Not yet");
    await expect(serve(site.root, { ...options, port: handle.port }, testLogger)).rejects.toThrow();
    expect(sessions(site.root, journal)).toHaveLength(1);
    const stamp = await get("__webette-version");
    site.write("Notes/Hello/start.md", "Edited during Test");
    const until = Date.now() + 4500;
    while (await get("__webette-version") === stamp && Date.now() < until) await Bun.sleep(50);
    expect(await get("notes/hello/")).toContain("Edited during Test");
    site.write("_templates/layout/post.hbs", "{{#if}}");
    await Bun.sleep(250);
    expect(await get("notes/hello/")).toContain("Edited during Test");
    await assertUnchanged();
  } finally {
    await handle.stop();
  }
  expect(sessions(site.root, journal)).toEqual([]);
  await assertUnchanged();
}, 15000);
