/** Markdown blocks on one page share headings, footnote targets and link settings. */
import { expect, test } from "bun:test";
import { testSite } from "../test-site";

test("headings are unique across blocks, including collisions with a numbered title", async () => {
  using site = testSite({
    "Posts/First/01 Start.md": "# Same\n\n## Same 2\n\n## Same\n",
    "Posts/First/02 More.md": "## Sáme\n\n# Final **notes**\n",
    "Posts/Other/01 Start.md": "# Same",
    "_templates/layout/index.hbs": "{{#each blocks}}{{{content.html}}}{{/each}}",
    "index/01 Welcome.md": "## Home",
    "index/02 More.md": "## Home",
  });
  const ids = (file: string) => [...site.read(file).matchAll(/<h[1-6] [^>]*id="([^"]+)"/g)].map(([, id]) => id);
  await site.build();
  expect(ids("posts/first/index.html")).toEqual(["same", "same-2", "same-3", "same-4", "final-notes"]);
  expect(ids("posts/other/index.html")).toEqual(["same"]);
  expect(ids("index.html")).toEqual(["home", "home-2"]);
});

test("footnotes in separate blocks have distinct references, descriptions and backlinks", async () => {
  using site = testSite({
    "Posts/First/01 Start.md": "An idea.[^1]\n\n[^1]: First source.",
    "Posts/First/02 More.md": "Another idea.[^1]\n\n[^1]: Second source.",
  });
  await site.build();
  const html = site.read("posts/first/index.html");
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
  expect(ids).toHaveLength(6);
  expect(new Set(ids).size).toBe(6);
  const links = [...html.matchAll(/(?:href="#|aria-describedby=")([^"]+)"/g)].map(([, target]) => target);
  expect(links.sort()).toEqual(ids.sort());
});

test("a remark transform runs once and externalLinks stays off when internal references resolve", async () => {
  using site = testSite({
    "Posts/First/01 Note.md": "# Start\n\n[Elsewhere](https://example.org/) and [More](entry: Other)",
    "Posts/Other/01 Note.md": "Other",
    "webette.config.ts": `export default {
      templates: { root: "_templates" },
      markdown: {
        externalLinks: false,
        headingShift: 1,
        remarkPlugins: [() => tree => {
          tree.children.push({ type: "paragraph", children: [{ type: "text", value: "Only once" }] });
        }],
      }
    }`,
  });
  await site.build();
  const html = site.read("posts/first/index.html");
  expect(html).toContain('href="/posts/other/"');
  expect(html).toContain('<h2 id="start"');
  expect(html).not.toContain('target="_blank"');
  expect(html.match(/Only once/g)).toHaveLength(1);
});

test("links, images and repeated headings work inside a group of blocks", async () => {
  using site = testSite({
    "Posts/Note/01 Start.md": "## First",
    "Posts/Note/02 Album/01 Text.md": "## First\n\n[All](collection: Posts)\n\n![Pier](block: 02 Album/02 Pier.svg)",
    "Posts/Note/02 Album/02 Pier.svg": '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"></svg>',
    "Posts/Note/03 End.md": "## First",
    "_templates/layout/post.hbs": "{{> items items=blocks}}",
    "_templates/partial/items.hbs": "{{#each items}}{{{content.html}}}{{#if content.meta.renderedInline}}inline image{{/if}}{{#if subBlocks}}{{> items items=subBlocks}}{{/if}}{{/each}}",
  });
  await site.build();
  const page = site.read("posts/note/index.html");
  expect(page).toContain('id="first-2"');
  expect(page).toContain('id="first-3"');
  expect(page).toContain('href="/posts/"');
  expect(page).toContain('src="/assets/images/');
  expect(page).toContain("inline image");
});

test("embedding an image from a different page leaves the local namesake visible", async () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"></svg>';
  using site = testSite({
    "Posts/One/Photo.svg": svg,
    "Posts/Two/Photo.svg": svg,
    "Posts/Two/See.md": "![Other photo](entry: One, block: Photo.svg)",
    "_templates/layout/post.hbs": "{{#each blocks}}{{{content.html}}}{{#if content.meta.renderedInline}}hidden{{/if}}{{/each}}",
  });
  await site.build();
  const page = site.read("posts/two/index.html");
  expect(page).toContain("/posts/one/");
  expect(page).not.toContain("hidden");
});

test("links and navigation items point to the final route when a page is named Tag", async () => {
  using site = testSite({
    "Posts/Tag/Text.md": "By the river",
    "Posts/Hello/Read.md": "[On the river](entry: Tag)",
    "Posts/Hello/navigation.webt": "- collection: Posts, entry: Tag",
    "_templates/layout/post.hbs": "{{#each blocks}}{{{content.html}}}{{#each content.data.items}}Visit {{route}}{{/each}}{{/each}}",
  });
  await site.build();
  const page = site.read("posts/hello/index.html");
  expect(site.exists("posts/tag-0/index.html")).toBe(true);
  expect(page).toContain('href="/posts/tag-0/"');
  expect(page).toContain("Visit /posts/tag-0/");
});

test("renaming a reserved section preserves the full address of its children", async () => {
  using site = testSite({
    "Tag/Places/Pier/Text.md": "The harbour",
    "Posts/Hello/Read.md": "[On the pier](collection: Tag/Places, entry: Pier)",
  });
  await site.build();
  expect(site.exists("tag-0/places/pier/index.html")).toBe(true);
  expect(site.read("posts/hello/index.html")).toContain('href="/tag-0/places/pier/"');
});

test("a plugin reserves only its top-level path and disabled tag pages reserve nothing", async () => {
  using site = testSite({
    "_plugins/map/README.md": "**Name**: Map\n**Version**: 1.0\n**Author**: Example\n**License**: MIT",
    "_plugins/map/map.js": 'export default { pluginId: "map", onInit(ctx) { ctx.addReservedRoute("map") } }',
    "Map/North/Text.md": "From the north",
    "Posts/Map/Text.md": "A map",
    "Posts/Tag/Text.md": "Tag",
    "Posts/Hello/Read.md": "[North](collection: Map, entry: North) [A map](entry: Map) [Tag](entry: Tag)",
  });
  site.configure({ tags: { enabled: false }, plugins: { dir: "_plugins" } });
  await site.build();
  const page = site.read("posts/hello/index.html");
  for (const path of ["map-0/north", "posts/map", "posts/tag"]) {
    expect(site.exists(path + "/index.html"), path).toBe(true);
    expect(page).toContain('href="/' + path + '/"');
  }
});
