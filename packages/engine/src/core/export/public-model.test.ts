/** Exercise the shared view through the same builds that install a site. */
import { expect, test } from "bun:test";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import type { PluginContext } from "../../plugins/types";
import { buildForArchive } from "../build";
import { collectAllEntries, collectAllTags, findEntriesByTags, normalizeTags } from "../tag-filter";
import { testLogger, testSite } from "../test-site";
import { publicPassages } from "./passages";
import type { PublicModel } from "./public-model";

const now = new Date("2026-02-14T11:00:00Z");
const config = { site: { title: "Mica", lang: "fr", publicModel: true }, tags: { generatePages: false } };
const marked = '<section data-webette-text>{{#each blocks}}{{{content.html}}}{{/each}}</section>';
const plugin = "**Name**: Example\n**Version**: 1.0\n**Author**: Example\n**License**: MIT";

test("the public file is opt-in and changing the setting keeps the working model", async () => {
  using site = testSite({ "Contact/Text.md": "Not marked for sharing" });
  await site.build({ now });
  expect(site.exists("webette.json")).toBeFalse();
  site.configure(config);
  await site.build({ now });
  const first = site.read("webette.json");
  expect(JSON.parse(first).rootEntries[0].name).toBe("Contact");
  expect(first).not.toContain("Not marked");
  site.write("webette.settings.json", '{"site":{"publicModel":false}}');
  await site.build({ readContent: false });
  expect(site.read("webette.json")).toBe(first);
  await site.build();
  expect(site.exists("webette.json")).toBeFalse();
  expect(site.readModel("root-entries/contact.json")).toContain("Not marked");
  expect(site.readModel("root-entries/contact.json")).toContain(now.toISOString());
});

test("Test, Build and plugin hooks agree on the same listed entries, tags and marked passages", async () => {
  using site = testSite({
    "_templates/layout/post.hbs": '<aside>PRIVATE footer</aside>' + marked,
    "_templates/layout/index.hbs": marked,
    "index/Welcome.md": "Home page",
    "Posts/index/Intro.md": "Posts page",
    "Posts/01 One/01 Start.md": "Read **this**.\n\n## Café\n\nSummer & light.",
    "Posts/01 One/02 Do not show.md": "PRIVATE ignored",
    "Posts/01 One/ignore.webt": "02 Do not show.md",
    "Posts/01 One/description.webt": "One short description.",
    "Posts/01 One/name.webt": "First post",
    "Posts/01 One/tag.webt": "Cinema\nArt",
    "Posts/02 Later/Start.md": "PRIVATE draft",
    "Posts/02 Later/tag.webt": "PRIVATE tag",
    "Posts/02 Later/draft.webt": "",
    "Posts/03 Secret/Start.md": "PRIVATE unlisted",
    "Posts/03 Secret/unlisted.webt": "",
    "Invited/unlisted.webt": "",
    "Invited/More/Only/Start.md": "PRIVATE branch",
    "Contact/Start.md": "Write to us.",
    "Off menu/unlisted.webt": "",
    "Off menu/Start.md": "PRIVATE root",
    "_plugins/sample/README.md": plugin,
    "_plugins/sample/sample.js": `let first
      export default {
        transformEntry(entry) { entry.extra = "PRIVATE plugin value" },
        async onGeneratePages(site, ctx) {
          first = ctx.publicModel
          if (first.collections[0].entries.some(e => !Object.isFrozen(e.tags))) throw Error("mutable tags")
          await ctx.writeOutput("titles.txt",first.collections[0].entries.map(e=>e.name).join(" / "))
        },
        onBuilt(site, ctx) {
          if (first !== ctx.publicModel) throw Error("model changed between hooks")
        }
      }`,
  });
  site.configure({ ...config, site: { ...config.site, custom: "PRIVATE setting" },
    plugins: { dir: "_plugins" }, pluginConfig: { sample: { key: "PRIVATE option" } } });
  await using preview = await site.preview({ now });
  await preview.render();
  expect(preview.read("posts/later/index.html")).toContain("PRIVATE draft");
  const shared = preview.read("webette.json");
  expect(preview.read("titles.txt")).toBe("First post");
  expect(shared).not.toContain(site.root);
  expect(shared).not.toMatch(/PRIVATE|secret|later|invited|off-menu|\.md|fingerprint|rawName|historyDates|config|\*\*/i);
  const model = JSON.parse(shared);
  expect(model.site).toEqual({ title: "Mica", lang: "fr" });
  expect(model.rootEntries.map((e: any) => e.route)).toEqual(["/contact/"]);
  expect(model.index.passages[0].text).toBe("Home page");
  expect(model.collections).toHaveLength(1);
  expect(model.collections[0].passages[0].text).toBe("Posts page");
  expect(model.collections[0].entries).toEqual([{
    name: "First post", slug: "one", route: "/posts/one/", tags: ["Cinema", "Art"],
    description: "One short description.", blocks: [], createdAt: now.toISOString(), updatedAt: now.toISOString(),
    passages: [{ id: "", heading: "", text: "Read this." }, { id: "cafe", heading: "Café", text: "Summer & light." }],
  }]);
  await site.build({ now, prettyPrint: false });
  expect(site.read("webette.json")).toBe(shared);
  expect(site.read("posts/secret/index.html")).toContain("PRIVATE unlisted");
  expect(site.readModel("entries/posts/one.json")).toContain("PRIVATE ignored");
  expect(site.readModel("entries/posts/one.json")).toContain("PRIVATE plugin value");
  expect(site.readModel("site.json")).toContain("PRIVATE option");
  site.write("Posts/01 One/unlisted.webt");
  await site.build({ now, generateIndex: false });
  const next = JSON.parse(site.read("webette.json"));
  expect(next.index).toBeUndefined();
  expect(next.collections[0].route).toBeUndefined();
  expect(next.collections[0].entries).toEqual([]);
  expect(site.read("titles.txt")).toBe("");
});

test("plugin tag helpers accept public entries and preserve their routes", async () => {
  using site = testSite({
    "Guide/Photos/Text.md": "Photos",
    "Guide/Photos/tag.webt": "Images\nTravel",
    "Intro/Text.md": "Introduction",
    "Intro/tag.webt": "Images",
  });
  site.configure(config);
  await site.build({ now });
  const { collections, rootEntries }: PublicModel = JSON.parse(site.read("webette.json"));
  const tags: PluginContext["tags"] = {
    collect: collectAllEntries, filter: findEntriesByTags, collectAllTags, normalizeTags,
  };
  const entries = tags.collect(collections, rootEntries);
  const matches = tags.filter(entries, { tags: "Images, Travel", mode: "and" });
  const routes: string[] = matches.map(entry => entry.route);
  expect(routes).toEqual(["/guide/photos/"]);
  expect(tags.collectAllTags(rootEntries)).toEqual(["Images"]);
  expect(tags.normalizeTags(matches[0]!.tags)).toEqual(["Images", "Travel"]);
  expect(tags.filter(rootEntries, { tags: matches[0]!.tags })).toEqual(rootEntries);
  expect(tags.collectAllTags(entries)).toEqual(["Images", "Travel"]);
});

test("a marked index or entry cannot put a draft or an unlisted neighbour back in search", async () => {
  const lists = `{{#each entries}} {{name}}{{/each}}
    {{#each rootEntries}} {{name}}{{/each}}
    {{#each collections}} {{name}} {{#each entries}} {{name}}{{/each}}{{/each}}
    {{#each collection.entries}} {{name}}{{/each}}
    {{#each model.collections}} {{name}} {{#each entries}} {{name}}{{/each}}{{/each}}
    {{#each model.indexes.collections}} {{displayName}}{{/each}}
    {{#each model.rootEntries}} {{name}}{{/each}}
    {{nextEntry.name}}`;
  const page = `<main data-webette-text>{{#each blocks}}{{{content.html}}}{{/each}}${lists}</main>`;
  using site = testSite({
    "_templates/layout/index.hbs": page,
    "_templates/layout/post.hbs": page,
    "index/Intro.md": "Home introduction",
    "Articles/index/Start.md": "Article list",
    "Articles/01 News/Start.md": "Some news",
    "Articles/02 Unfinished/Start.md": "Future article",
    "Articles/02 Unfinished/draft.webt": "",
    "Articles/03 Invitation/Start.md": "By invitation",
    "Articles/03 Invitation/unlisted.webt": "",
    "Friends/Hello/First.md": "Hello",
    "Friends/unlisted.webt": "",
    "Friends/index/name.webt": "Invitation list",
    "Friends/index/Start.md": "For friends",
    "Later/Start.md": "Not yet",
    "Later/draft.webt": "",
    "Hidden/Start.md": "Not on the menu",
    "Hidden/unlisted.webt": "",
  });
  site.configure(config);
  await using preview = await site.preview({ now });
  await preview.render();
  expect(preview.read("articles/index.html")).toContain("Unfinished");
  expect(preview.read("index.html")).toContain("Later");
  await site.build({ now });
  for (const json of [preview.read("webette.json"), site.read("webette.json")]) {
    expect(json).not.toMatch(/Unfinished|Invitation|Friends|Later|Hidden/i);
    const model = JSON.parse(json);
    expect(model.index.passages[0].text).toContain("Home introduction");
    const [collection] = model.collections;
    expect(collection.passages[0].text).toContain("Article list");
    expect(collection.passages[0].text).toContain("News");
    expect(collection.entries[0].passages[0].text).toContain("Some news");
  }
});

test("a media block keeps its name and working address after a rename in Test", async () => {
  using site = testSite({
    "Guide/01 Écouter/01 Voix.wav": "audio fixture",
    "Guide/01 Écouter/02 Notes.wav": "another fixture",
    "Guide/01 Écouter/ignore.webt": "02 Notes.wav",
  });
  site.configure(config);
  await using preview = await site.preview({ now });
  await preview.render();
  const media = () => JSON.parse(preview.read("webette.json")).collections[0].entries[0].blocks;
  expect(media()).toMatchObject([{ type: "audio", name: "Voix" }]);
  expect(preview.read(media()[0].route)).toBe("audio fixture");
  site.write("Guide/01 Écouter/01 Leçon.wav", "replacement");
  rmSync(join(site.root, "Guide/01 Écouter/01 Voix.wav"));
  await preview.render();
  expect(media()).toMatchObject([{ type: "audio", name: "Leçon" }]);
  expect(preview.read(media()[0].route)).toBe("replacement");
  expect(preview.read("webette.json")).not.toMatch(/Notes|Voix/);
});

test("take plain text from selected passages only and preserve headings and inline text", () => {
  const html = `<nav data-webette-text>skip</nav><div hidden><span data-webette-text>skip</span></div>
    <article data-webette-text>
      <p>Le <strong>port</strong> de Brest &amp; l’&eacute;t&eacute;.</p><div data-webette-ignore>skip</div>
      <p aria-hidden="true">skip</p><p hidden>skip</p><button>skip</button><style>skip</style>
      <script>skip</script><template>skip</template>
      <h2 id="salut">Les <em>horaires</em></h2><p>Le mercredi.</p><p>Le jeudi.</p>
    </article>
    <aside>skip</aside><p data-webette-text>Et le samedi.</p>`;
  expect(publicPassages(html)).toEqual([
    { id: "", heading: "", text: "Le port de Brest & l’été." },
    { id: "salut", heading: "Les horaires", text: "Le mercredi.\nLe jeudi.\nEt le samedi." },
  ]);
  expect(publicPassages("<article>Text outside the selection.</article>")).toEqual([]);
});

test("repository archives never publish their packaging time", async () => {
  using site = testSite({ "About/Text.md": "About" });
  site.configure(config);
  const read = async () => {
    const dir = await buildForArchive(site.root, testLogger);
    return readFileSync(join(dir, "webette.json"), "utf8");
  };
  const shared = await read();
  expect(shared).not.toMatch(/At":/);
  rmSync(join(site.root, ".webette"), { recursive: true });
  expect(await read()).toBe(shared);
});
