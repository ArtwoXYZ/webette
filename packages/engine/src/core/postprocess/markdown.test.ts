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
