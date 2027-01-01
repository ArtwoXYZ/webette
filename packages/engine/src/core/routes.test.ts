/** The same public address must never refer to two source folders. */
import { expect, test } from "bun:test";
import { renameSync } from "node:fs";
import { join } from "node:path";
import { testSite } from "./test-site";
import type { Site } from "./model";
import { matchCollection } from "./targets";

test("a literal suffix keeps its address beside repeated names, even on a draft", async () => {
  using site = testSite({
    "Posts/01 Café/Text.md": "First post",
    "Posts/02 Cafe/Text.md": "Second post",
    "Posts/03 Cafe-2/Text.md": "Third post",
    "Posts/03 Cafe-2/draft.webt": "",
    "Posts/04 Cafe/Text.md": "Last post",
  });
  await using preview = await site.preview({ includeDrafts: true });
  await preview.render();
  for (const [slug, text] of [["cafe", "First"], ["cafe-3", "Second"], ["cafe-2", "Third"], ["cafe-4", "Last"]]) {
    expect(preview.read(`posts/${slug}/index.html`)).toContain(text + " post");
  }
  await site.build();
  expect(site.exists("posts/cafe-2/index.html")).toBe(false);
  expect(site.read("posts/cafe-3/index.html")).toContain("Second post");
  expect(site.read("posts/cafe-4/index.html")).toContain("Last post");
});

test("collections, entries and reserved tag pages share the space under their parent", async () => {
  using site = testSite({
    "01 Café/First/Note.md": "A collection",
    "02 Cafe/Note.md": "A page",
    "Travel/01 Pier/One/Note.md": "On deck",
    "Travel/02 Pier/Note.md": "At sea",
    "Travel/03 Tag-0/Note.md": "Page zero",
    "Travel/04 Tag/North/Note.md": "Northern shore",
    "News/01 Tag/Note.md": "An entry called Tag",
    "News/02 Tag-0/Post/Note.md": "A nested collection",
  });
  await site.build();
  for (const [route, text] of [
    ["cafe/first", "A collection"], ["cafe-2", "A page"],
    ["travel/pier/one", "On deck"], ["travel/pier-2", "At sea"],
    ["travel/tag-0", "Page zero"], ["travel/tag-1/north", "Northern shore"],
    ["news/tag-1", "An entry called Tag"], ["news/tag-0/post", "A nested collection"],
  ] as const) expect(site.read(route + "/index.html")).toContain(text);
});

test("identically named collections in different branches keep independent indexes, media and links", async () => {
  const shape = (colour: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="${colour}"/></svg>`;
  using site = testSite({
    "01 Work/Photos/index/Read.md": "Work photos",
    "01 Work/Photos/Day/Note.md": "A studio",
    "02 Personal/Photos/index/Read.md": "Personal photos",
    "02 Personal/Photos/Day/Note.md": "At home",
    "01 Work/Photos/Day/01 Café.svg": shape("red"),
    "01 Work/Photos/Day/02 Cafe.svg": shape("green"),
    "01 Work/Photos/Day/03 Cafe-2.svg": shape("blue"),
    "02 Personal/Photos/Day/01 Café.svg": shape("gray"),
    "Links/Read.md": "[Home](collection: Personal/Photos, entry: Day) [Studio](collection: Work/Photos, entry: Day)",
    "_templates/layout/index.hbs": "{{#each blocks}}{{{content.html}}}{{/each}}",
  });
  await site.build();
  const model = JSON.parse(site.readModel("site.json")) as Site;
  const folders = model.collections!.filter(c => c.name === "Photos");
  expect(new Set(folders.map(c => c.slug)).size).toBe(2);
  expect(new Set(folders.map(c => c.id)).size).toBe(2);
  expect(matchCollection(model, "02 Personal/Photos")?.route).toBe("/personal/photos/");
  expect(matchCollection(model, "/work/photos/")?.route).toBe("/work/photos/");
  expect(matchCollection(model, "Missing/Photos")).toBeUndefined();
  for (const [branch, title] of [["work", "Work"], ["personal", "Personal"]]) {
    expect(site.read(`${branch}/photos/index.html`)).toContain(title + " photos");
    expect(site.read("links/index.html")).toContain(`href="/${branch}/photos/day/"`);
  }
  for (const [name, colour] of [["cafe", "red"], ["cafe-3", "green"], ["cafe-2", "blue"]]) {
    expect(site.read(`assets/images/work/photos/day/${name}.svg`)).toContain(`fill="${colour}"`);
  }
  expect(site.read("assets/images/personal/photos/day/cafe.svg")).toContain('fill="gray"');
  renameSync(join(site.root, "01 Work/Photos"), join(site.root, "01 Work/Studio"));
  site.write("Links/Read.md", "[Home](collection: Personal/Photos, entry: Day)");
  await site.build();
  expect(site.read("personal/photos/day/index.html")).toContain("At home");
  expect(site.read("personal/photos/index.html")).toContain("Personal photos");
});

test("two explicit routes pointing to one page report the conflict and keep the last build", async () => {
  using site = testSite({
    "One/A/Text.md": "First",
    "Two/B/Text.md": "Second",
  });
  await site.build();
  site.configure({ collections: { One: { route: "lake" }, Two: { route: "lake" } } });
  await expect(site.build()).rejects.toMatchObject({
    problem: { kind: "duplicateRoute", route: "/lake/", source: "Two" },
  });
  expect(site.exists("lake/index.html")).toBe(false);
  expect(site.read("one/a/index.html")).toContain("First");
  expect(site.read("two/b/index.html")).toContain("Second");
});

test("moving an album in a different branch cannot take over another album’s dates", async () => {
  using site = testSite({ "Work/01 Photos/Day/Note.md": "First album" });
  await site.build({ now: new Date("2026-03-01") });
  site.write("Personal/02 Photos/Day/Note.md", "Second album");
  site.write("Personal/02 Photos/index/Hello.md", "Second album cover");
  await site.build({ now: new Date("2026-04-01") });
  const readPersonal = () => {
    const model = JSON.parse(site.readModel("site.json")) as Site;
    const album = model.collections!.find(c => c.route === "/personal/photos/")!;
    const index = JSON.parse(site.readModel("indexes/collections/" + album.slug + ".json"));
    return [album, album.entries[0]!, index].map(item => [item.createdAt, item.updatedAt]);
  };
  const before = readPersonal();
  expect(before[0]![0]).toContain("2026-04-01");
  renameSync(join(site.root, "Work/01 Photos"), join(site.root, "Work/01 Archive"));
  await site.build({ now: new Date("2026-05-01") });
  expect(readPersonal()).toEqual(before);
});

test("a dotted name or an explicit number points at the requested folder", async () => {
  using site = testSite({
    "Photos.fr/01 Station/01 A.md": "First stop",
    "Photos.fr/02 Station/01 B.md": "Last stop",
    "Photos.org/01 Station/01 C.md": "Another stop",
    "Links/01 List.md": "[Home](collection: Photos.fr, entry: 02 Station) [Away](collection: Photos.org, entry: Station)",
    "Links/02 reference.webt": "collection: Photos.fr, entry: 02 Station, block: 01 B.md",
  });
  await site.build();
  const links = site.read("links/index.html");
  expect(links).toContain('href="/photos-fr/station-2/"');
  expect(links).toContain('href="/photos-org/station/"');
  expect(links).toContain("Last stop");
});
