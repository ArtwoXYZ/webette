/** Handwritten lists and automatic menus use the same visibility and current-page rules. */
import { expect, test } from "bun:test";
import { renameSync } from "node:fs";
import { join } from "node:path";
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

test("numbered pages and collections share the order of the site folder", async () => {
  using site = testSite({
    "_templates/layout/post.hbs": example["_templates/layout/post.hbs"],
    "_templates/partial/items.hbs": item,
    "01 À propos/navigation.webt": "",
    "02 Notes/01 Hall/texte.md": "Le hall",
  });
  const check = async (order: string) => {
    await site.build();
    const page = site.read("a-propos/index.html");
    expect(page).toContain("menu:" + order);
    expect(page).toContain("plan:" + order);
  };
  await check("[*/a-propos/][/notes/][/notes/hall/]");
  renameSync(join(site.root, "02 Notes"), join(site.root, "01 Notes"));
  renameSync(join(site.root, "01 À propos"), join(site.root, "02 À propos"));
  await check("[/notes/][/notes/hall/][*/a-propos/]");
  site.configure({ sorting: { order: "desc" } });
  await check("[*/a-propos/][/notes/][/notes/hall/]");
  site.configure({ sorting: { entries: { type: "updated", order: "desc" } } });
  await check("[*/a-propos/][/notes/][/notes/hall/]");
  site.configure({ sorting: { collections: { order: "desc" } } });
  await check("[*/a-propos/][/notes/][/notes/hall/]");
});

test("numbered subcollections stay with their siblings in a collection menu", async () => {
  using site = testSite({
    "_templates/layout/post.hbs": example["_templates/layout/post.hbs"],
    "_templates/partial/items.hbs": item,
    "Trips/01 North/Oslo/arrival.md": "Norway",
    "Trips/02 South/navigation.webt": "mode: collection\ncollection: current",
    "Trips/03 West/Porto/arrival.md": "Portugal",
  });
  await site.build();
  const page = site.read("trips/south/index.html");
  const order = "[*/trips/][/trips/north/][/trips/north/oslo/][*/trips/south/][/trips/west/][/trips/west/porto/]";
  expect(page).toContain("menu:" + order);
  expect(page).toContain("plan:" + order);
  site.write("Trips/02 South/navigation.webt", "- collection: Trips, entry: South\n- collection: North");
  await site.build();
  expect(site.read("trips/south/index.html")).toContain("plan:[*/trips/south/][/trips/north/]");
});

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
