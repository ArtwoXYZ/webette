/** Keep each site's plugins, templates and generated pages inside that build. */
import { expect, test } from "bun:test";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { testSite } from "../core/test-site";

const metadata = "**Name**: Sample\n**Version**: 1.0\n**Author**: Example\n**License**: MIT";
const extra = "_plugins/example/example.js";
const plugins = { dir: "_plugins" };

test("reload imported plugin code and keep the last output on a broken hook or module", async () => {
  using site = testSite({
    "Posts/One/start.md": "Here",
    "_plugins/example/README.md": metadata,
    "_plugins/example/value.ts": 'export const name = "First";',
    [extra]: 'import {name} from "./value"; export default { transformEntry(entry) {entry.name = name} };',
  });
  site.configure({ plugins });
  await site.build();
  expect(site.read("posts/one/index.html")).toContain("First");
  site.write("_plugins/example/value.ts", 'export const name = "Later";');
  await site.build();
  expect(site.read("posts/one/index.html")).toContain("Later");
  site.write(extra, 'export default { transformEntry() { throw new Error("Broken hook") } };');
  await expect(site.build()).rejects.toThrow("Broken hook");
  expect(site.read("posts/one/index.html")).toContain("Later");
  site.write(extra, "export default {");
  await expect(site.build()).rejects.toThrow("example.js");
  expect(site.read("posts/one/index.html")).toContain("Later");
});

test("helpers and partials belong to one render, including after a file is removed", async () => {
  using one = testSite({
    "Page/a.md": "Hello",
    "_plugins/example/README.md": metadata,
    [extra]: 'export function extendTemplates(hb) {hb.registerHelper("stamp", () => "site one")}',
    "_templates/partial/private.hbs": "secret from site one",
    "_templates/layout/post.hbs": "{{stamp}} {{> private}}",
  });
  one.configure({ plugins });
  await one.build();
  expect(one.read("page/index.html")).toContain("site one secret");
  using two = testSite({ "Page/b.md": "Two", "_templates/layout/post.hbs": "{{stamp}}" });
  await two.build();
  expect(two.read("page/index.html")).not.toContain("site one");
  rmSync(join(one.root, "_templates/partial/private.hbs"));
  await expect(one.build()).rejects.toThrow("private");
  expect(one.read("page/index.html")).toContain("secret");
});

test("root and collection indexes receive transforms and plugins see the current build mode", async () => {
  using site = testSite({
    "index/home.md": "Home", "Posts/index/intro.md": "Intro", "Posts/One/a.md": "First",
    "_plugins/example/README.md": metadata,
    [extra]: `export default {
      transformEntry(entry, ctx) { entry.displayName = (ctx.preview ? "Preview" : "Build") + " " + entry.name; },
      async onGeneratePages(site, ctx) {
        await ctx.writeOutput("feed.xml", [site.indexes.root, ...Object.values(site.indexes.collections), site.collections[0].entries[0]]
          .map(e => e.displayName).join("|"));
      }
    }`,
  });
  site.configure({ plugins });
  await site.build();
  expect(site.read("feed.xml").split("|").filter(s => s.startsWith("Build "))).toHaveLength(3);
  await site.build({ liveReload: true });
  expect(site.read("feed.xml").split("|").filter(s => s.startsWith("Preview "))).toHaveLength(3);
  site.write(extra, 'export default { onGeneratePages(site, ctx) { return ctx.writeOutput("../elsewhere", "hidden") } };');
  await expect(site.build()).rejects.toThrow("elsewhere");
  site.write(extra, 'export default { onGeneratePages(site, ctx) { return ctx.renderPage({route:"/posts/one/", layoutName:"post"}) } };');
  await expect(site.build()).rejects.toThrow("posts/one");
});

test("publication hooks only see finished local builds and store receipts outside the output", async () => {
  using site = testSite({
    "Posts/One/start.md": "First",
    "_plugins/example/README.md": metadata,
    [extra]: `export default {
      async onBuilt(site, ctx) {
        const previous = await ctx.readState();
        await ctx.saveState({ count: (previous?.count ?? 0) + 1, urls: ctx.sitemap.map(p => p.loc) });
      }
    }`,
  });
  site.configure({ site: { url: "https://example.test/notes" }, plugins });
  const state = () => Bun.file(join(site.root, ".webette/plugins/example.json"));
  await site.build({ liveReload: true });
  await site.build({ exportModel: { only: true } });
  await site.build({ readContent: false });
  expect(await state().exists()).toBeFalse();
  await site.build();
  expect(await state().json()).toEqual({ count: 1, urls: [
    "https://example.test/notes/", "https://example.test/notes/posts/", "https://example.test/notes/posts/one/",
  ] });
  expect(site.exists(".webette/plugins/example.json")).toBeFalse();
  await site.build();
  site.write("_templates/layout/post.hbs", "{{#if}}");
  await expect(site.build()).rejects.toThrow();
  expect((await state().json()).count).toBe(2);
}, 20000);
