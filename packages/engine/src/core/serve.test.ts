/** Run the preview against a temporary site. No network sharing or fixed ports. */
import { expect, test } from "bun:test";
import { mkdirSync, renameSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { serve } from "./serve";
import { testLogger, testSite } from "./test-site";

const files = {
  "Notes/Hello/start.md": "First post",
  "Notes/Later/draft.webt": "",
  "Notes/Later/article.md": "Not yet",
};
const options = { verbose: false, port: 0 };

test("serve reports the actual port, decodes assets, hides the model and returns real 404s", async () => {
  using site = testSite(files);
  const handle = await serve(site.root, options, testLogger);
  try {
    expect(handle.port).toBeGreaterThan(0);
    const get = (route: string, method = "GET") => fetch(`http://127.0.0.1:${handle.port}${route}`, { method });
    expect(await (await get("/")).text()).toContain("__webette-version");
    expect(await (await get("/notes/hello/")).text()).toContain("First post");
    expect(await (await get("/notes/later/")).text()).toContain("Not yet");
    site.write("_public/Été en ville.txt", "été");
    expect(await (await get("/%C3%89t%C3%A9%20en%20ville.txt")).text()).toBe("été");
    expect((await get("/", "POST")).status).toBe(405);
    expect(await (await get("/", "HEAD")).text()).toBe("");
    expect((await get("/%zz")).status).toBe(400);
    mkdirSync(join(site.output, "empty"));
    for (const route of ["/empty/", "/missing", "/_model/site.json", "/%5fmodel/site.json", "/nginx.conf", "/.htaccess"]) {
      expect((await get(route)).status, route).toBe(404);
    }
    expect(await (await get("/missing")).text()).toContain("Page missing");
    if (process.platform !== "win32") {
      symlinkSync(join(site.root, "webette.config.ts"), join(site.output, "private.txt"));
      expect((await get("/private.txt")).status).toBe(404);
    }
  } finally {
    await Promise.all([handle.stop(), handle.stop()]);
  }
});

test("serve can exclude drafts and recovers after an invalid edit without a rebuild loop", async () => {
  using site = testSite(files);
  site.tool({ serve: { watcherDebounceMs: 40 } });
  const handle = await serve(site.root, { ...options, includeDrafts: false }, testLogger);
  const get = (route: string) => fetch(`http://127.0.0.1:${handle.port}${route}`);
  const version = async () => (await get("/__webette-version")).text();
  const waitForChange = async (before: string) => {
    const until = Date.now() + 4000;
    while (Date.now() < until) {
      await Bun.sleep(35);
      const current = await version();
      if (current !== before) return current;
    }
    throw new Error("The preview did not pick up a save");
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
    const edited = await waitForChange(initial);
    const html = await (await get("/notes/hello/")).text();
    expect(html).toContain("Edited post");
    expect(html).toContain("Fixed title");

    renameSync(join(site.root, "Notes/Hello"), join(site.root, "Notes/Goodbye"));
    const renamed = await waitForChange(edited);
    expect((await get("/notes/hello/")).status).toBe(404);
    expect((await get("/notes/goodbye/")).status).toBe(200);
    rmSync(join(site.root, "Notes/Goodbye"), { recursive: true });
    const removed = await waitForChange(renamed);
    expect((await get("/notes/goodbye/")).status).toBe(404);
    await Bun.sleep(300);
    expect(await version()).toBe(removed);
  } finally {
    await handle.stop();
  }
}, 16000);
