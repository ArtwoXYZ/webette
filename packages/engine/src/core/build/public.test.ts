/** A build must be ready to upload as a whole, including plugin output and theme assets. */
import { expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { testLogger, testSite } from "../test-site";
import { buildForArchive } from "./index";
import { inventory, reviewBuild } from "./public";

const plugin = "**Name**: Example\n**Version**: 1.0\n**Author**: Example\n**License**: MIT";

for (const overwrite of ["replace-files", "replace-all"]) {
  test(overwrite + " installs only the current pages, media and public plugin files", async () => {
    using site = testSite({
      "Posts/One/start.md": "First version",
      "Posts/Secret/start.md": "PRIVATE",
      "Posts/Secret/photo.svg": '<svg xmlns="http://www.w3.org/2000/svg"><title>PRIVATE</title></svg>',
      "Posts/Secret/draft.webt": "",
      "Posts/Secret/tag.webt": "PRIVATE",
      "_templates/assets/picture.txt": "Public",
      "_templates/assets/.env": "PRIVATE",
      "_templates/assets/deep/.git/config": "PRIVATE",
      "_templates/assets/deep/trace.log": "PRIVATE",
      "_templates/assets/deep/Logs.jsonl": "PRIVATE",
      "_templates/assets/deep/_guide/Readme.md": "PRIVATE",
      "_templates/assets/deep/_Plugins/info.json": "PRIVATE",
      "_templates/assets/deep/Webette.settings.json": "PRIVATE",
      "_templates/assets/deep/webette.tool.ts": "PRIVATE",
      "_templates/assets/deep/_model/site.json": "PRIVATE",
      "_templates/assets/deep/nginx.conf": "PRIVATE",
      "_templates/assets/.htaccess": "PRIVATE",
      "_public/unrelated.txt": "PRIVATE",
      "_public/assets/removed.txt": "PRIVATE",
      "_plugins/sample/README.md": plugin,
      "_plugins/sample/sample.js": `export default {
        async onGeneratePages(site, ctx) {
          ctx.addExpectedDir("assets");
          await ctx.writeOutput("feed.xml", "<rss/>");
          await ctx.renderPage({ route: "/archive/", layoutName: "index" });
        }
      }`,
    });
    site.tool({ build: { overwrite, includeDrafts: true, writeNginxSample: true } });
    site.configure({
      site: { publicModel: true },
      plugins: { dir: "_plugins" }, templates: { root: "_templates", assets: { dir: "assets", publicBase: "/assets" } },
    });
    const result = await site.build();
    expect(result).toMatchObject({ pages: 4, draftsSkipped: 1, outputDir: site.output, exportDir: site.model });
    const files = await inventory(site.output);
    for (const file of ["index.html", "archive/index.html", "assets/picture.txt", "sitemap.xml", "feed.xml", "webette.json"]) {
      expect(files).toHaveProperty([file]);
    }
    expect(Object.keys(files).join("\n")).not.toMatch(/_model|\.env|\.git|trace\.log|\.htaccess|nginx\.conf|unrelated|secret|removed/i);
    for (const file of Object.keys(files)) {
      expect(site.read(file)).not.toMatch(/PRIVATE|data-webette-preview|__webette-version/);
    }
    expect(site.readModel("site.json")).not.toContain("Secret");
    expect(await Bun.file(join(site.root, ".webette/build/nginx.conf")).exists()).toBeTrue();
    expect(await Bun.file(join(site.root, ".webette/build/files.json")).json()).toEqual({ output: "_public", files });
    using outside = testSite({});
    const snapshot = join(outside.root, "publish");
    await reviewBuild(site.root, snapshot);
    expect(await Bun.file(join(snapshot, "webette.json")).text()).toBe(site.read("webette.json"));
    site.write("webette.settings.json", '{"site":{"publicModel":false}}');
    await site.build();
    expect(site.exists("webette.json")).toBeFalse();
    const review = await reviewBuild(site.root, join(outside.root, "without-model"));
    expect(review.files).not.toHaveProperty(["webette.json"]);
  });
}

test("a model export keeps the last build and its dates, even when content reading is off", async () => {
  using site = testSite({ "Posts/One/text.md": "First", "Posts/Two/text.md": "Second" });
  const first = new Date("2025-01-03T12:00:00.000Z");
  const next = new Date("2026-03-01T12:00:00.000Z");
  const file = "entries/posts/one.json";
  const result = await site.build({ now: first });
  const model = site.readModel(file);
  const files = await inventory(site.output);
  const receipt = await Bun.file(join(site.root, ".webette/build/files.json")).text();
  site.write("Posts/One/text.md", "Edited");
  for (const options of [{ exportModel: { only: true } }, { readContent: false }]) {
    const exported = await site.build({ ...options, now: next });
    expect(exported).toMatchObject({ pages: 0, outputDir: null, exportDir: join(site.root, ".webette/export") });
    expect((await Bun.file(join(exported.exportDir, file)).text()).includes("Edited")).toBe(options.readContent !== false);
    expect(site.readModel(file)).toEqual(model);
    expect(await inventory(site.output)).toEqual(files);
    expect(await Bun.file(join(site.root, ".webette/build/files.json")).text()).toBe(receipt);
  }
  expect(result.exportDir).toBe(site.model);
  site.write("Posts/One/text.md", "First");
  await site.build({ now: next });
  expect(site.readModel(file)).toEqual(model);
  expect(await inventory(site.output)).toEqual(files);
});

test("repository archives omit temporary dates, keep authored ones and skip external hooks", async () => {
  using site = testSite({
    "Posts/One/start.md": "First", "Posts/Two/start.md": "Second", "About/start.md": "About the site",
    "_plugins/dates/README.md": plugin,
    "_plugins/dates/dates.js": `export default {
      transformEntry(entry) {
        if (entry.slug === "one") entry.updatedAt = "2024-06-01T10:00:00.000Z";
        if (entry.slug === "two") entry.createdAt = "2023-08-03T11:00:00.000Z";
      },
      onBuilt() { throw new Error("Do not publish from a repository check"); }
    }`,
  });
  site.configure({ plugins: { dir: "_plugins" } });
  await buildForArchive(site.root, testLogger);
  const first = site.read("sitemap.xml");
  expect(first).toContain("<lastmod>2024-06-01T10:00:00.000Z</lastmod>");
  expect(first.match(/<lastmod>/g)).toHaveLength(1);
});

test("a link in plugin output cannot replace a finished build or enter a review", async () => {
  using site = testSite({ "Page/text.md": "Good" });
  using out = testSite();
  await site.build();
  site.write("_plugins/link/README.md", plugin);
  site.write("_plugins/link/link.js", `import { symlinkSync } from "node:fs";
    export default { onGeneratePages(_, ctx) { symlinkSync(ctx.rootDir, ctx.outputDir + "/link", "junction") } }`);
  site.configure({ plugins: { dir: "_plugins" } });
  await expect(site.build()).rejects.toThrow("link");
  expect(site.read("page/index.html")).toContain("Good");
  symlinkSync(site.root, join(site.output, "link"), "junction");
  await expect(reviewBuild(site.root, join(out.root, "snapshot"))).rejects.toThrow("link");
});
