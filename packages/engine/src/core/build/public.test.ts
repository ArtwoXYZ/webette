/** Public copies must come from a fresh render, never a working preview. */
import { expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { testLogger, testSite } from "../test-site";
import { buildPublic } from "./index";

function destination() {
  const parent = mkdtempSync(join(tmpdir(), "webette-copy-"));
  const path = join(parent, "Site prêt");
  return { path, parent, [Symbol.dispose]() { rmSync(parent, { recursive: true, force: true }); } };
}

test("a clean export omits the model, drafts, leftover files and private assets", async () => {
  using out = destination();
  using site = testSite({
    "Posts/One/start.md": "First version",
    "Posts/Secret/start.md": "A draft",
    "Posts/Secret/draft.webt": "",
    "_templates/assets/picture.txt": "Public",
    "_templates/assets/.env": "PRIVATE",
    "_templates/assets/deep/.git/config": "PRIVATE",
    "_templates/assets/deep/trace.log": "PRIVATE",
  });
  site.configure({ templates: { root: "_templates", assets: { dir: "assets", publicBase: "/assets" } } });
  const previewReport = await site.build({ liveReload: true, includeDrafts: true });
  expect(previewReport).toEqual({ pages: 4, draftsSkipped: 0 });
  const preview = site.read("posts/one/index.html");
  site.write("_public/unrelated.txt", "PRIVATE");
  site.write("Posts/One/start.md", "Edited before export");
  const report = await buildPublic(site.root, out.path, testLogger);
  expect(report).toEqual({ pages: 3, draftsSkipped: 1 });
  const files = readdirSync(out.path, { recursive: true }).map(name => String(name).replaceAll("\\", "/"));
  expect(files).toContain("index.html");
  expect(files).toContain("assets/picture.txt");
  expect(files).toContain("sitemap.xml");
  expect(files.join("\n")).not.toMatch(/_model|\.env|\.git|trace\.log|\.htaccess|nginx\.conf|unrelated|secret/);
  const text = readFileSync(join(out.path, "posts/one/index.html"), "utf8");
  expect(text).toContain("Edited before export");
  expect(text).not.toContain("EventSource");
  expect(site.read("posts/one/index.html")).toEqual(preview);
  expect(site.exists("posts/secret/index.html")).toBe(true);
  expect(site.read("unrelated.txt")).toBe("PRIVATE");
  expect(readdirSync(site.root).filter(name => name.startsWith(".webette-build-"))).toEqual([]);
});

test("repeated exports keep only recorded or authored sitemap dates", async () => {
  using site = testSite({
    "Posts/One/start.md": "First",
    "Posts/Two/start.md": "Second",
    "About/start.md": "About the site",
    "_plugins/dates/README.md": "**Name**: Dates\n**Version**: 1.0\n**Author**: Example\n**License**: MIT",
    "_plugins/dates/dates.js": `export default {
      pluginId: "dates",
      transformEntry(entry) {
        if (entry.slug === "one") entry.updatedAt = "2024-06-01T10:00:00.000Z";
        if (entry.slug === "two") entry.createdAt = "2023-08-03T11:00:00.000Z";
      }
    }`,
  });
  site.configure({ plugins: { dir: "_plugins" } });
  const copy = async () => {
    using out = destination();
    await buildPublic(site.root, out.path, testLogger);
    return readFileSync(join(out.path, "sitemap.xml"), "utf8");
  };
  const first = await copy();
  expect(first).toContain("<lastmod>2024-06-01T10:00:00.000Z</lastmod>");
  expect(first.match(/<lastmod>/g)).toHaveLength(1);
  expect(await copy()).toBe(first);
  expect(existsSync(site.output)).toBe(false);

  const saved = "2025-01-03T12:00:00.000Z";
  await site.build({ now: new Date(saved) });
  expect(await copy()).toBe(site.read("sitemap.xml"));
  site.write("Posts/Two/start.md", "Edited since the last build");
  const changed = await copy();
  expect(changed).toContain("<lastmod>2024-06-01T10:00:00.000Z</lastmod>");
  expect(changed).toContain(`<lastmod>${saved}</lastmod>`);
  expect(changed).not.toMatch(/<loc>\/posts\/two\/<\/loc>\s*<lastmod>/);
  expect(await copy()).toBe(changed);
});

test("export keeps generated files but never calls the publication hook", async () => {
  using site = testSite({
    "Posts/One/start.md": "First",
    "_plugins/sample/README.md": "**Name**: Example\n**Version**: 1.0\n**Author**: Example\n**License**: MIT",
    "_plugins/sample/sample.js": `export default {
      pluginId: "sample",
      async onGeneratePages(site, ctx) {
        await ctx.writeOutput("feed.xml", "<rss/>");
        await ctx.renderPage({ route: "/archive/", layoutName: "index" });
      },
      onBuilt() { throw new Error("Do not publish while preparing files"); }
    }`,
  });
  using out = destination();
  site.configure({ plugins: { dir: "_plugins" } });
  const report = await buildPublic(site.root, out.path, testLogger);
  expect(report.pages).toBe(4);
  expect(existsSync(join(out.path, "archive/index.html"))).toBe(true);
  expect(readFileSync(join(out.path, "feed.xml"), "utf8")).toBe("<rss/>");
  expect(existsSync(site.output)).toBe(false);
});

test("exports never replace a file or write back inside the project, even through a link", async () => {
  using site = testSite({ "Posts/One/start.md": "First" });
  using out = destination();
  writeFileSync(out.path, "Keep this");
  await expect(buildPublic(site.root, out.path, testLogger)).rejects.toThrow();
  expect(readFileSync(out.path, "utf8")).toBe("Keep this");
  await expect(buildPublic(site.root, join(site.root, "copy"), testLogger)).rejects.toThrow();
  symlinkSync(site.root, join(out.parent, "link"), "junction");
  await expect(buildPublic(site.root, join(out.parent, "link/copy"), testLogger)).rejects.toThrow();
  expect(existsSync(join(site.root, "copy"))).toBe(false);
});

test("a render failure leaves no destination folder and no preview output", async () => {
  using site = testSite({ "Posts/One/start.md": "First", "_templates/layout/post.hbs": "{{#if}}" });
  using out = destination();
  await expect(buildPublic(site.root, out.path, testLogger)).rejects.toThrow();
  expect(existsSync(out.path)).toBe(false);
  expect(existsSync(site.output)).toBe(false);
});
