/** Handwritten lists and automatic menus use the same visibility and current-page rules. */
import { expect, test } from "bun:test";
import { testSite } from "./test-site";

const item = "{{#each items}}[{{#if isActive}}*{{/if}}{{route}}]{{#if children}}{{> items items=children}}{{/if}}{{/each}}";
const example = {
  "_templates/layout/post.hbs": [
    "<div>menu:{{#menu}}{{> items items=items}}{{/menu}}</div>",
    "<div>chapters:{{#menu hideEntries=true}}{{> items items=items}}{{/menu}}</div>",
    "<div>plan:{{#each blocks}}{{> items items=content.data.items}}{{/each}}</div>",
  ].join("\n"),
  "_templates/partial/items.hbs": item,
  "List/Intro.md": "All",
  "Posts/List/navigation.webt": "",
  "Photos/List/First.md": "Another list",
  "Notes/Private/Text.md": "Unlisted",
  "Notes/Private/unlisted.webt": "",
};

test("a list starting with a collection or entry respects its order and scope", async () => {
  using site = testSite({
    ...example,
    "Posts/List/navigation.webt": "name: Two sections\n- collection: Photos\n  - entry: List\n- collection: Posts",
    "List/navigation.webt": "- entry: List",
    "Photos/List/navigation.webt": "mode: collection\ncollection: current\nentries link: false",
  });
  await site.build();
  expect(site.read("posts/list/index.html")).toContain("plan:[/photos/][/photos/list/][*/posts/]");
  expect(site.read("list/index.html")).toContain("plan:[*/list/]");
  expect(site.read("photos/list/index.html")).toContain("plan:[*/photos/][*/photos/list/]");
});

test("menus suppress the last unlisted child and highlight only the current route", async () => {
  using site = testSite(example);
  await site.build();
  const post = site.read("posts/list/index.html");
  expect(post).not.toContain("/notes/private/");
  expect(post).toContain("chapters:[/notes/][/photos/][*/posts/]");
  expect(post).toContain("menu:[/list/][/notes/][/photos/][/photos/list/][*/posts/][*/posts/list/]");
  expect(post).toContain("plan:[/list/][/notes/][/photos/][/photos/list/][*/posts/][*/posts/list/]");
});

test("a missing or unlisted selection never turns into a site-wide menu", async () => {
  using site = testSite({
    ...example,
    "Notes/unlisted.webt": "",
    "Notes/Another/Text.md": "On a hidden shelf",
    "Posts/List/navigation.webt": "- collection: Missing",
    "List/navigation.webt": "- collection: Notes, entry: Another",
  });
  await site.build();
  expect(site.read("posts/list/index.html")).toContain("plan:</div>");
  expect(site.read("list/index.html")).not.toContain("/notes/another/");
});
