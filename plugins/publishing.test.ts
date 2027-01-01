/** Build real site folders with the extensions in the catalogue. */
import { expect, test } from "bun:test";
import { join } from "node:path";
import { rmSync, symlinkSync } from "node:fs";
import { testSite } from "../packages/engine/src/core/test-site";

const plugins = (...names: string[]) => names.map(name => join(import.meta.dir, name, name + ".js"));
const now = new Date("2026-12-01T10:00:00Z");
const site = { title: "Rock & ink", url: "https://example.org/", lang: "en" };

test("entry dates control the post, sort order and sitemap, then revert to the automatic history", async () => {
  using blog = testSite({
    "_templates/layout/post.hbs": "{{entry.createdAt}} / {{entry.updatedAt}}",
    "Posts/Alpha/start.md": "First",
    "Posts/Zulu/start.md": "Last",
    "About/start.md": "About me",
    "About/created.webt": "2021-08-03",
    "Posts/Alpha/created.webt": "2020-12-14",
    "Posts/Zulu/created.webt": "2024-02-29\n",
    "Posts/Zulu/updated.webt": "2025-03-01T17:25:00+01:00",
  });
  blog.configure({ site, plugins: plugins("entry-dates"), sorting: { entries: { type: "created", order: "desc" } } });
  await blog.build({ now });
  expect(blog.read("posts/zulu/index.html")).toContain("2024-02-29T00:00:00.000Z / 2025-03-01T16:25:00.000Z");
  expect(blog.read("about/index.html")).toContain("2021-08-03");
  const home = blog.read("index.html");
  expect(home).toMatch(/Zulu[\s\S]*Alpha/);
  expect(blog.read("sitemap.xml")).toMatch(/posts\/zulu\/<\/loc>\s*<lastmod>2025-03-01T16:25:00.000Z/);

  rmSync(join(blog.root, "Posts/Zulu/created.webt"));
  rmSync(join(blog.root, "Posts/Zulu/updated.webt"));
  await blog.build({ now: new Date("2026-12-02T10:00:00Z") });
  expect(blog.read("posts/zulu/index.html")).toContain(now.toISOString() + " / " + now.toISOString());
});

test("reject invalid, ambiguous, reversed and linked dates while preserving the previous version", async () => {
  using blog = testSite({ "Post/text.md": "Post", "Post/created.webt": "2024-05-01" });
  blog.configure({ site, plugins: plugins("entry-dates") });
  await blog.build({ now });
  for (const value of ["2025-02-29", "May 10", "2024-05-02T14:00", "2024-04-30", ""]) {
    blog.write("Post/updated.webt", value);
    await expect(blog.build({ now })).rejects.toThrow("updated.webt");
  }
  const link = join(blog.root, "Post/updated.webt");
  rmSync(link);
  symlinkSync("created.webt", link);
  await expect(blog.build({ now })).rejects.toThrow("updated.webt");
  expect(blog.read("post/index.html")).toContain("Post");
});

test("RSS selects collections, respects publication dates and never leaks drafts or unlisted items", async () => {
  using blog = testSite({
    "Posts/Alpha/start.md": "First", "Posts/Alpha/created.webt": "2022-10-17",
    "Posts/Zulu/start.md": "Last", "Posts/Zulu/created.webt": "2024-02-29",
    "Posts/Zulu/name.webt": "Nature & <cities>",
    "Posts/Zulu/description.webt": "Étude de l’eau & de l’air.",
    "Posts/Zulu/tag.webt": "land & sea",
    "Posts/Hidden/start.md": "Unlisted", "Posts/Hidden/unlisted.webt": "",
    "Posts/Draft/start.md": "Draft", "Posts/Draft/draft.webt": "",
    "Photos/Sky/start.md": "Other", "About/start.md": "Root",
    "Private/Secret/start.md": "Sensitive", "Private/unlisted.webt": "",
  });
  const base = { site, plugins: plugins("entry-dates", "rss"), tags: { generatePages: false } };
  blog.configure({ ...base, pluginConfig: { rss: { collections: ["posts"] } } });
  await using preview = await blog.preview({ now });
  await preview.render();
  const text = preview.read("feed.xml");
  expect(text).toContain('<rss version="2.0"');
  expect(text).toContain("<title>Rock &amp; ink</title>");
  expect(text).toContain("<title>Nature &amp; &lt;cities&gt;</title>");
  expect(text).toContain("<description>Étude de l’eau &amp; de l’air.</description>");
  expect(text).toContain("<category>land &amp; sea</category>");
  expect(text).toContain("<pubDate>Thu, 29 Feb 2024 00:00:00 GMT</pubDate>");
  expect(text).toContain('href="https://example.org/feed.xml"');
  expect(text).toMatch(/posts\/zulu\/[\s\S]*posts\/alpha\//);
  expect(text.match(/<item>/g)).toHaveLength(2);
  expect(text).not.toMatch(/hidden|draft|photos|sky|about|private|secret/i);
  await blog.build({ now });
  expect(blog.read("feed.xml")).toBe(text);
  expect(blog.exists("webette.json")).toBeFalse();

  blog.configure({ ...base, pluginConfig: { rss: { limit: 1, collections: ["posts"] } } });
  await blog.build({ now });
  expect(blog.read("feed.xml").match(/<item>/g)).toHaveLength(1);
  blog.configure(base);
  await blog.build({ now });
  expect(blog.read("feed.xml")).toContain("https://example.org/about/");
  expect(blog.read("feed.xml")).not.toContain("secret");
  blog.configure({ site, tags: { generatePages: false } });
  await blog.build({ now });
  expect(blog.exists("feed.xml")).toBeFalse();
}, 20000);

test("RSS requires a web address and rejects invalid settings", async () => {
  using blog = testSite({ "Post/text.md": "Post" });
  blog.configure({ plugins: plugins("rss") });
  await expect(blog.build({ now })).rejects.toThrow("site.url");
  for (const rss of [{ collections: "posts" }, { limit: -1 }, { includeRoot: "yes" }]) {
    blog.configure({ site, plugins: plugins("rss"), pluginConfig: { rss } });
    await expect(blog.build({ now })).rejects.toThrow("rss");
  }
  expect(blog.exists("feed.xml")).toBeFalse();
});
