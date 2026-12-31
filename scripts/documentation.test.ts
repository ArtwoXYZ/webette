/** Run the examples as written so the manual follows the engine and starters. */
import { expect, test } from "bun:test";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { testSite } from "../packages/engine/src/core/test-site";
import { Journey } from "../starters/game/_templates/assets/journey.js";
import { checkPages } from "./check-sites";
import { buildClean, copySite } from "./site-build";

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

for (const lang of ["en", "fr"]) {
  const fr = lang === "fr";
  const lesson = (path: string) => examples((fr ? "fr/" : "") + path);

  test(`${lang} visual novel lesson adds a third choice and remembers the detour`, async () => {
    using site = testSite();
    const script = await lesson("04 Cookbook/07 Write a visual novel");
    await copySite(join(root, "starters/game"), site.root);
    const folder = "index/" + lang + "/";
    const scene = folder + (fr ? "09 Le kiosque/01 Journal.txt" : "09 The kiosk/01 Paper.txt");
    const first = folder + (fr ? "01 Le quai/02 Minuit.txt" : "01 Platform nine/02 Midnight.txt");
    const board = folder + (fr ? "02 Le tableau/01 Les lettres.txt" : "02 The board/01 The letters.txt");
    site.write(scene, script("text"));
    site.write(first, await readFile(join(site.root, first), "utf8") + "\n" + script("text", 1));
    const extra = script("text", 2);
    site.write(board, (await readFile(join(site.root, board), "utf8")).replace("@shake screen", extra + "\n@shake screen"));
    await buildClean(site.root);
    const home = site.read("index.html");
    const books = JSON.parse(home.match(/<script id="story"[^>]*>([\s\S]+?)<\/script>/)![1]!);
    for (const choice of [0, 2]) {
      const reader = new Journey(books[lang].scenes);
      while (!reader.last) reader.advance();
      expect(reader.choices).toHaveLength(3);
      reader.advance(choice);
      const text = [];
      do { text.push(reader.line.text); } while (reader.advance());
      expect(reader.here.scene.name).toBe(fr ? "Le tableau" : "The board");
      expect(text.includes(extra.split(/\r?\n/)[1]!)).toBe(choice === 2);
    }
  }, 15000);

  test(`${lang} cookbook adds a letter, a reading list, a home page and an RSS feed to the blog`, async () => {
    using site = testSite();
    const post = await lesson("04 Cookbook/01 Write a first post");
    const home = await lesson("04 Cookbook/02 Change the home page");
    const links = await lesson("04 Cookbook/03 Make a reading list");
    const rss = await lesson("04 Cookbook/04 Offer an RSS feed");
    await copySite(join(root, "starters/blog"), site.root);
    const title = fr ? "Au petit jour" : "First light";
    const slug = fr ? "au-petit-jour" : "first-light";
    const heading = fr ? "sur-la-jetee" : "on-the-pier";
    const list = fr ? "liste-de-lecture" : "reading-list";
    const folder = `Posts/05 ${title}`;
    site.write(join(folder, fr ? "01 Lettre.md" : "01 Letter.md"), post("md"));
    site.write(join(folder, "description.webt"), post("text"));
    await buildClean(site.root);
    const index = site.read("index.html");
    expect(index).toContain(post("text"));
    expect(index).toContain(title);
    expect(index.indexOf(title)).toBeLessThan(index.indexOf("The last ferry"));
    expect(site.read(`posts/${slug}/index.html`)).toContain(`id="${heading}"`);

    site.write(fr ? "Liste de lecture/01 Liens.md" : "Reading list/01 Links.md", links("md"));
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
    expect(site.read("index.html")).toContain(fr ? "Lire les billets" : "Read Posts");
    expect(site.read("index.html")).toContain(`href="/${list}/"`);
    expect(site.read(`${list}/index.html`)).toContain(`href="/posts/${slug}/#${heading}"`);
    expect(site.read("feed.xml")).toContain(`https://example.org/posts/${slug}/`);
    expect(site.read("feed.xml")).not.toContain("https://example.org/about/");
  }, 20000);

  test(`${lang} template and navigation snippets link to the right letters`, async () => {
    const config = await lesson("03 Reference/04 Site configuration");
    const templates = await lesson("03 Reference/06 Template context");
    const nav = await lesson("03 Reference/08 Navigation plans");
    using site = testSite({
      "webette.config.ts": config("ts"),
      "_templates/wrapper/wrapper.hbs": templates("hbs"),
      "_templates/layout/post.hbs": nav("hbs"),
      "_templates/partial/navigation-items.hbs": nav("hbs", 1),
      "List/navigation.webt": nav("text"),
      [fr ? "Lettres/Au petit jour/01 Texte.md" : "Posts/First light/01 Text.md"]: "Hello",
      [fr ? "Lettres/Le retour/01 Texte.md" : "Posts/The return/01 Text.md"]: "Back again",
    });
    await buildClean(site.root);
    const list = site.read("list/index.html");
    expect(list).toContain(fr ? "Sur la jetée" : "At the pier");
    expect(list).toContain(fr ? 'href="/lettres/au-petit-jour/"' : 'href="/posts/first-light/"');
    expect(list).toContain(fr ? 'href="/lettres/le-retour/"' : 'href="/posts/the-return/"');
    expect(list).toContain(fr ? "Dernière lettre" : "Last letter");
  });

  test(`${lang} plugin guide writes its configured file and page`, async () => {
    const config = await lesson("03 Reference/04 Site configuration");
    const plugin = await lesson("03 Reference/10 Write a plugin");
    using site = testSite({
      "webette.config.ts": config("ts").replace("export default {", plugin("ts").replace(/};$/, "")),
      "_plugins/stamp/README.md": plugin("md"),
      "_plugins/stamp/stamp.js": plugin("js"),
      "Hello/01 Text.md": "Hello",
    });
    await buildClean(site.root);
    expect(site.read("stamp.txt")).toBe(fr ? "Fait main" : "Made by hand");

    site.write("_plugins/stamp/stamp.js", plugin("js", fr ? 1 : 2));
    await buildClean(site.root);
    expect(site.read("my-plugin/index.html")).toContain("Hello from my plugin!");
  });
}
