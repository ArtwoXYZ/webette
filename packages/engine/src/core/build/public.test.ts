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
  await site.build({ liveReload: true, includeDrafts: true });
  const preview = site.read("posts/one/index.html");
  site.write("_public/unrelated.txt", "PRIVATE");
  site.write("Posts/One/start.md", "Edited before export");
  await buildPublic(site.root, out.path, testLogger);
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

test("export keeps generated files but never calls the publication hook", async () => {
  using site = testSite({
    "Posts/One/start.md": "First",
    "_plugins/sample/README.md": "**Name**: Example\n**Version**: 1.0\n**Author**: Example\n**License**: MIT",
    "_plugins/sample/sample.js": `export default {
      pluginId: "sample",
      async onGeneratePages(site, ctx) {
        await ctx.writeOutput("feed.xml", "<rss/>");
      },
      onBuilt() { throw new Error("Do not publish while preparing files"); }
    }`,
  });
  using out = destination();
  site.configure({ plugins: { dir: "_plugins" } });
  await buildPublic(site.root, out.path, testLogger);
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
