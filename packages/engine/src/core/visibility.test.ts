/** What reaches the public pages when a site mixes drafts, hidden entries and tags. */
import { expect, test } from "bun:test";
import { testSite } from "./test-site";

const tagLayouts = {
  "_templates/layout/tag-index.hbs": '{{#each tags}}<a href="{{tagRoute this ../collection}}">{{this}}</a>{{/each}}',
  "_templates/layout/tag-page.hbs": '<h1>{{tag}}</h1>{{#each entries}}<a href="{{route}}">{{name}}</a>{{/each}}',
  "_templates/layout/post.hbs": '{{#each entry.tags}}<a href="{{tagRoute this}}">{{slugifyTag this}}</a>{{/each}}',
};

test("a draft home page and nested drafts are absent from a build, including the tree", async () => {
  using site = testSite({
    "_templates/layout/index.hbs": "{{#each blocks}}{{{content.html}}}{{/each}}",
    "index/intro.md": "Work in progress",
    "index/draft.webt": "",
    "Hidden/intro.md": "Spare page",
    "Hidden/draft.webt": "",
    "Notes/Letters/Secret/intro.md": "Spare entry",
    "Notes/Letters/Secret/draft.webt": "",
    "Notes/Letters/Published/intro.md": "Public",
  });
  await using preview = await site.preview({ includeDrafts: true });
  await preview.render();
  expect(preview.read("index.html")).toContain("Work in progress");
  expect(preview.readModel("site.json")).toContain("Notes/Letters/Secret");
  await site.build();
  expect(site.read("index.html")).not.toContain("Work in progress");
  expect(await Bun.file(site.model + "/indexes/root.json").exists()).toBe(false);
  expect(site.readModel("site.json")).not.toContain("Notes/Letters/Secret");
  expect(site.readModel("site.json")).not.toContain("Hidden");
  expect(site.readModel("site.json")).toContain("Notes/Letters/Published");
});

test("unlisted pages stay reachable without appearing in tag lists, helpers or the sitemap", async () => {
  using site = testSite({
    ...tagLayouts,
    "_templates/layout/index.hbs": "{{#each (getSiteTags)}}{{this}} {{/each}}{{#each (getCollectionTags collection)}}{{this}} {{/each}}",
    "Posts/Public/Page.md": "A letter",
    "Posts/Public/tag.webt": "mail",
    "Posts/Spare/Page.md": "Address only",
    "Posts/Spare/unlisted.webt": "",
    "Posts/Spare/tag.webt": "mail\nsecret",
    "Address/Page.md": "Top level",
    "Address/unlisted.webt": "",
    "Address/tag.webt": "secret",
    "Desk/unlisted.webt": "",
    "Desk/Drawers/Draft/Page.md": "Nested",
    "Desk/Drawers/Draft/tag.webt": "cabinet",
  });
  await site.build();
  expect(site.exists("posts/spare/index.html")).toBe(true);
  expect(site.exists("desk/drawers/draft/index.html")).toBe(true);
  for (const file of ["index.html", "posts/index.html", "tag/index.html", "posts/tag/index.html",
    "tag/mail/index.html", "posts/tag/mail/index.html", "sitemap.xml"]) {
    expect(site.read(file)).not.toMatch(/cabinet|secret|spare|drawers/i);
  }
  expect(site.read("tag/mail/index.html")).toContain("/posts/public/");
  expect(site.exists("posts/tag/secret/index.html")).toBe(false);
  expect(site.exists("tag/secret/index.html")).toBe(false);
});

test("distinct tags with similar spellings keep their own pages, including commas", async () => {
  using site = testSite({
    ...tagLayouts,
    "Posts/One/Page.md": "One",
    "Posts/One/tag.webt": "C#\nHello, world",
    "Posts/Two/Page.md": "Two",
    "Posts/Two/tag.webt": "C++",
  });
  // Two entries, two indexes and two sets of four tag pages.
  expect((await site.build()).pages).toBe(12);
  for (const prefix of ["", "posts/"]) {
    const index = site.read(prefix + "tag/index.html");
    for (const [label, name] of [["C#", "one"], ["C++", "two"], ["Hello, world", "one"]] as const) {
      const match = [...index.matchAll(/href="\/([^"]+)">([^<]+)<\/a>/g)].find(link => link[2] === label);
      expect(match).toBeDefined();
      const page = site.read(match![1] + "index.html");
      expect(page).toContain("<h1>" + label + "</h1>");
      expect(page).toContain('/posts/' + name + '/');
      if (prefix) expect(site.read("posts/" + name + "/index.html")).toContain('href="/' + match![1] + '"');
    }
  }
});
