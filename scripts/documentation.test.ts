/** Run the examples as written so the manual follows the engine and starters. */
import { expect, test } from "bun:test";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { testSite } from "../packages/engine/src/core/test-site";
import { buildClean, checkPages, copySite } from "./check-sites";

const root = join(import.meta.dir, "..");

async function examples(lesson: string) {
  const page = await readFile(join(root, "websites/documentation", lesson, "01 Guide.md"), "utf8");
  const snippets = [...page.matchAll(/```(\w+)\r?\n([\s\S]*?)\r?\n```/g)];
  return (language: string, index = 0) => {
    const snippet = snippets.filter(([, lang]) => lang === language)[index]?.[2];
    if (!snippet) throw new Error("Missing " + language + " example in " + lesson);
    return snippet;
  };
}

test("the cookbook adds a letter, a reading list, a home page and an RSS feed to the blog", async () => {
  using site = testSite();
  const post = await examples("04 Cookbook/01 Write a first post");
  const home = await examples("04 Cookbook/02 Change the home page");
  const links = await examples("04 Cookbook/03 Make a reading list");
  const rss = await examples("04 Cookbook/04 Offer an RSS feed");
  await copySite(join(root, "starters/blog"), site.root);
  site.write("Posts/05 First light/01 Letter.md", post("md"));
  site.write("Posts/05 First light/description.webt", post("text"));
  await buildClean(site.root);
  const index = site.read("index.html");
  expect(index).toContain(post("text"));
  expect(index.indexOf("First light")).toBeLessThan(index.indexOf("The last ferry"));
  expect(site.read("posts/first-light/index.html")).toContain('id="on-the-pier"');

  site.write("Reading list/01 Links.md", links("md"));
  site.write("index/01 Introduction.md", links("md", 1));
  site.write("_templates/layout/home.hbs", home("hbs"));
  const config = await readFile(join(site.root, "webette.config.ts"), "utf8");
  site.write("webette.config.ts", config
    .replace('"templates": {', '"templates": {\n' + home("ts"))
    .replace("export default {", "export default {\n" + rss("ts")));
  site.write("webette.settings.json", '{"site":{"url":"https://example.org"}}');
  const wrapper = await readFile(join(site.root, "_templates/wrapper/wrapper.hbs"), "utf8");
  site.write("_templates/wrapper/wrapper.hbs", wrapper.replace("</head>", rss("html") + "\n</head>"));
  const target = join(site.root, "_plugins/rss");
  await mkdir(target, { recursive: true });
  await copySite(join(root, "plugins/rss"), target);
  await buildClean(site.root);
  await checkPages(site.output, "example.org");
  expect(site.read("index.html")).toContain("Read Posts");
  expect(site.read("index.html")).toContain('href="/reading-list/"');
  expect(site.read("reading-list/index.html")).toContain('href="/posts/first-light/#on-the-pier"');
  expect(site.read("feed.xml")).toContain("https://example.org/posts/first-light/");
  expect(site.read("feed.xml")).not.toContain("https://example.org/about/");
}, 20000);

test("the template and navigation snippets render a linked list with custom labels", async () => {
  const config = await examples("03 Reference/04 Site configuration");
  const templates = await examples("03 Reference/06 Template context");
  const nav = await examples("03 Reference/08 Navigation plans");
  using site = testSite({
    "webette.config.ts": config("ts"),
    "_templates/wrapper/wrapper.hbs": templates("hbs"),
    "_templates/layout/post.hbs": nav("hbs"),
    "_templates/partial/navigation-items.hbs": nav("hbs", 1),
    "List/navigation.webt": nav("text"),
    "Posts/First light/01 Text.md": "Hello",
    "Posts/The return/01 Text.md": "Back again",
  });
  await buildClean(site.root);
  const list = site.read("list/index.html");
  expect(list).toContain("At the pier");
  expect(list).toContain('href="/posts/first-light/"');
  expect(list).toContain('href="/posts/the-return/"');
  expect(list).toContain("Last letter");
});

test("the plugin guide writes its configured text file", async () => {
  const config = await examples("03 Reference/04 Site configuration");
  const plugin = await examples("03 Reference/10 Write a plugin");
  using site = testSite({
    "webette.config.ts": config("ts").replace("export default {", plugin("ts").replace(/};$/, "")),
    "_plugins/stamp/README.md": plugin("md"),
    "_plugins/stamp/stamp.js": plugin("js"),
    "Hello/01 Text.md": "Hello",
  });
  await buildClean(site.root);
  expect(site.read("stamp.txt")).toBe("Made by hand");
});
