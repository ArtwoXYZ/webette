/** Run the examples as written so the manual follows the engine and starters. */
import { expect, test } from "bun:test";
import { mkdir, readFile, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { cartridgeSlot } from "../packages/app/src/shared/cartridge";
import { siteGuide } from "../packages/app/src/shared/site-guide";
import { downloads, lessonDownloads, lessonFiles, lessonSource } from "./package-manual";
import { packCartridge } from "./pack-cartridge";
import { loadSharp } from "../packages/engine/src/core/block-types/image/sharp-loader";
import { testSite } from "../packages/engine/src/core/test-site";
import { Journey } from "../starters/game/_templates/assets/journey.js";
import { checkPages } from "./check-sites";
import { buildClean, copySite } from "./site-build";

const root = join(import.meta.dir, "..");

test("the author tool checks a cartridge before writing and never imports the project", async () => {
  using parent = testSite();
  const slot = cartridgeSlot();
  const cartridge = await slot.insert(join(downloads, "my-site-plugin.zip"));
  if (!cartridge.ok) throw new Error(cartridge.reason);
  const project = await slot.create(parent.root, "site", cartridge.data.token, true);
  if (!project.ok) throw new Error(project.reason);
  const site = project.data;
  const output = join(parent.root, "site.zip");
  const write = (file: string, contents: string) => parent.write("site/" + file, contents);
  const config = await readFile(join(site, "webette.config.ts"), "utf8");
  const readme = "_plugins/reading-time/README.md";
  const header = await readFile(join(site, readme), "utf8");
  const js = "_plugins/reading-time/reading-time.js";
  const failIfLoaded = 'throw new Error("Project code ran during packaging")';
  write(js, failIfLoaded);
  await expect(packCartridge(site, join(site, "self.zip"))).rejects.toThrow("outside");
  write("webette.config.ts", failIfLoaded);
  expect(await packCartridge(site, "--config")).toContain("layout/entry.hbs");
  await expect(packCartridge(site, output)).rejects.toThrow("--config");
  write("webette.config.ts", config);
  write("webette.settings.json", "{}");
  await expect(packCartridge(site, output)).rejects.toThrow("webette.settings.json");
  await rm(join(site, "webette.settings.json"));
  write(readme, "**Name**: Reading time\n\n**License**: Apache-2.0");
  await expect(packCartridge(site, output)).rejects.toThrow("version, author, license");
  await rm(join(site, readme));
  await expect(packCartridge(site, output)).rejects.toThrow(readme);
  write(readme, header);
  await rm(join(site, js));
  await expect(packCartridge(site, output)).rejects.toThrow(js);
  expect(await Bun.file(output).exists()).toBe(false);
  write(js, failIfLoaded);
  await packCartridge(site, output);
  expect((await slot.insert(output)).ok).toBe(true);
});

async function examples(lesson: string) {
  const page = await lessonSource(join(root, "websites/documentation", lesson));
  const snippets = [...page.matchAll(/```(\w+)\r?\n([\s\S]*?)\r?\n```/g)];
  return (language: string, index = 0) => {
    const snippet = snippets.filter(([, lang]) => lang === language)[index]?.[2];
    if (!snippet) throw new Error("Missing " + language + " example in " + lesson);
    return snippet.replaceAll("\r\n", "\n");
  };
}

for (const lang of ["en", "fr"] as const) {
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
    site.write(scene, script("scene"));
    site.write(first, await readFile(join(site.root, first), "utf8") + "\n" + script("scene", 1));
    const extra = script("scene", 2);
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

  const id = fr ? "mon-site" : "my-site";
  const collection = fr ? "Ma collection" : "My collection";
  const collectionSlug = fr ? "ma-collection" : "my-collection";
  const listing = `${collectionSlug}/index.html`;
  const entrySlug = fr ? "mon-entree" : "my-entry";
  const folder = join(collection, fr ? "01 Mon entrée" : "01 My entry");
  const text = fr ? "01 Texte.md" : "01 Text.md";
  const emphasis = fr ? "en gras" : "three pots";
  const welcome = fr ? "index/01 Accueil.md" : "index/01 Welcome.md";
  const entryFile = `entries/${collectionSlug}/${entrySlug}.json`;
  const route = `/${collectionSlug}/${entrySlug}/`;
  const page = route.slice(1) + "index.html";
  const second = fr ? "Mon autre entrée" : "My other entry";
  const secondFolder = join(collection, "02 " + second);
  const secondRoute = fr ? "/ma-collection/mon-autre-entree/" : "/my-collection/my-other-entry/";
  const secondPage = secondRoute.slice(1) + "index.html";
  const imageName = fr ? "02 Le salon jaune.webp" : "02 Three pots by the window.svg";
  const imageURL = fr ? "/assets/images/salon.webp" : "/assets/images/semis.svg";
  const sample = join(root, "websites/documentation/_templates", imageURL);
  const draftLabel = fr ? "Brouillon" : "Draft";
  const heading = fr ? "mon-intertitre" : "my-heading";
  const theme = async () => ({
    ...await lessonFiles(lang, "01 First site"),
    ...await lessonFiles(lang, "02 Templates"),
  });
  const referenceTheme = async () => Object.fromEntries(Object.entries(await theme())
    .filter(([file]) => file.startsWith("_templates/") || file === "webette.config.ts"));

  test(`${lang} Handlebars quick reference reads the same entry on a page and in a list`, async () => {
    const path = "03 Reference/15 Handlebars";
    const doc = await lessonSource(join(root, "websites/documentation", fr ? "fr" : "", path));
    const [fields = [], meta = []] = doc.split(/^## /m)
      .map(section => [...section.matchAll(/^\| [^|]+ \| `(.+?)` \| `(.+?)` \|$/gm)])
      .filter(rows => rows.length);
    expect(fields.length).toBeGreaterThanOrEqual(10);
    const row = (column: number, rows = fields) => rows.map(field => field[column]).join("|");
    const example = await lesson(path);
    const siteTitle = "Archives";
    using site = testSite({
      "News/name.webt": "Updates",
      "News/description.webt": "Monthly",
      "News/01 May/01 Text.md": "A **sunny** day",
      "News/01 May/name.webt": "In May",
      "News/01 May/description.webt": "Spring",
      "News/01 May/tag.webt": "one\ntwo",
      "News/01 May/draft.webt": "",
      "Contact/01 Text.md": "Hello",
      "_templates/layout/index.hbs": [
        "{{#if collection}}", example("hbs"), "{{#each entries}}<output>" + row(2) + "</output>{{/each}}",
        "{{else}}", example("hbs", 1), example("hbs", 2),
        "{{#each collections}}<aside>" + row(2, meta) + "</aside>{{/each}}", "{{/if}}",
      ].join("\n"),
      "_templates/layout/post.hbs": [
        "<output>" + row(1) + "</output>", "<aside>" + row(1, meta) + "</aside>",
        example("hbs", 3), example("hbs", 4), example("hbs", 5),
      ].join("\n"),
      "_templates/wrapper/wrapper.hbs": "<header>" + example("hbs", 6) + "</header>" + example("hbs", 7),
    });
    site.configure({ site: { title: siteTitle, lang, url: "https://example.org" }, tags: { generatePages: false } });
    await using preview = await site.preview({ includeDrafts: true });
    await preview.render();
    const entry = preview.read("news/may/index.html");
    const index = preview.read("news/index.html");
    const output = (html: string) => html.match(/<output>(.+?)<\/output>/)?.[1];
    expect(output(entry)).toBe(output(index));
    expect(output(entry)).toStartWith("In May|May|01 May|Spring|In May|/news/may/|may|");
    expect(output(entry)).toEndWith("|" + draftLabel + "|1");
    expect(entry.replace(/\s+/g, " ")).toContain("one, two");
    expect(entry).toContain("<strong class=\"webt-md\">sunny</strong>");
    expect(entry).toContain("<p>Spring</p>");
    expect(entry).toContain(`<a href="/">${siteTitle}</a>`);
    expect(index).toContain('href="/news/may/"');
    const front = preview.read("index.html");
    const collectionData = `<aside>Archives|${lang}|https://example.org|Updates|News|/news/|Monthly</aside>`;
    expect(entry).toContain(collectionData);
    expect(front).toContain(collectionData);
    expect(front).not.toContain('href="/"');
    for (const link of ["/news/", "/news/may/", "/contact/"]) expect(front).toContain('href="' + link + '"');
  });

  test(`${lang} developer course builds from scratch, then adds a theme and reading time`, async () => {
    using site = testSite();
    await rm(site.root, { recursive: true });
    const add = async (chapter: string) => {
      for (const [path, file] of Object.entries(await lessonFiles(lang, chapter))) site.write(path, file);
      await buildClean(site.root);
      expect(site.read("index.html")).toContain(`href="/${collectionSlug}/"`);
      expect(site.read(listing)).toContain(`href="${route}"`);
      expect(site.read(page)).toContain(`id="${heading}"`);
    };
    await add("01 First site");
    const first = await lesson("05 Developers/01 First site");
    expect(site.read(listing)).toContain(first("html"));
    const entry = JSON.parse(site.readModel(entryFile));
    expect(entry.route).toBe(route);
    expect(entry.blocks[0].content.html).toContain(`<strong class="webt-md">${emphasis}</strong>`);
    expect(entry.blocks[0].content.raw.match(/\S+/g)).toHaveLength(fr ? 24 : 23);
    {
      const model = await lesson("01 Concept/02 The webette model");
      const title = model("text");
      expect(site.read(page)).toContain(model("html"));
      await using preview = await site.preview();
      await preview.render();
      site.write(join(folder, "name.webt"), title);
      await preview.render();
      expect(preview.read(listing)).toContain(`<a href="${route}">${title}</a>`);
      const html = preview.read(page).replace(/\s+/g, " ");
      expect(html).toContain(`<h1>${title}</h1>`);
      expect(html.match(/<title>(.*?)<\/title>/)?.[1]?.trim()).toBe(`${title} · ${fr ? "Mon site" : "My site"}`);
      expect(site.read(page)).not.toContain(title);
      expect(site.readModel(entryFile)).not.toContain(title);
      await rm(join(site.root, folder, "name.webt"));
      await preview.render();
      expect(preview.read(page)).toContain(model("html"));
    }
    await add("02 Templates");
    expect(site.read(page)).toContain('href="/assets/style.css"');
    expect(JSON.parse(site.readModel(entryFile)).fingerprint).toBe(entry.fingerprint);
    await add("03 Plugin");
    expect(site.read(page)).toContain(fr ? "1 min de lecture" : "1 min read");
    site.write(join(folder, "draft.webt"));
    await using preview = await site.preview();
    await preview.render();
    expect(preview.read(page)).toContain(draftLabel);
    expect(preview.read(page)).toContain(fr ? "1 min de lecture" : "1 min read");
    await rm(join(site.root, folder, "draft.webt"));
    expect(site.readModel("site.json")).not.toContain("readingMinutes");
    expect(site.readModel("indexes/root.json")).not.toContain("readingMinutes");
    for (const count of [200, 201]) {
      site.write(join(folder, text), "word ".repeat(count));
      await buildClean(site.root);
      const changed = JSON.parse(site.readModel(entryFile));
      expect(changed.readingMinutes).toBe(Math.ceil(count / 200));
      expect(changed.fingerprint).not.toBe(entry.fingerprint);
      expect(changed.createdAt).toBe(entry.createdAt);
    }
  }, 20000);

  test(`${lang} Handlebars examples render the same data in a wrapper, a layout and a partial`, async () => {
    const syntax = await lesson("03 Reference/15 Handlebars");
    const templates = await lesson("03 Reference/06 Template context");
    using site = testSite(await theme());
    const title = fr ? "Mon site" : "My site";
    const name = fr ? "Mon entrée" : "My entry";
    const bold = `<strong class="webt-md">${emphasis}</strong>`;
    site.write("_templates/wrapper/wrapper.hbs",
      templates("hbs").replace("<body>", `<body><header>${syntax("hbs", 6)}</header>`));
    site.write("_templates/layout/index.hbs",
      `<h1>{{#if collection}}{{displayName collection}}{{else}}{{site.title}}{{/if}}</h1>${syntax("hbs")}`);
    site.write("_templates/layout/entry.hbs", "{{> blocks}}");
    site.write("_templates/partial/blocks.hbs", `{{#each blocks}}
      <h1>{{../entry.name}} · {{@root.site.title}}</h1>
      <div>{{content.html}}</div>
      <div>{{{content.html}}}</div>
    {{/each}}`);
    await buildClean(site.root);
    const html = (path: string) => site.read(path).replace(/\s+/g, " ");
    expect(html("index.html")).toContain(`<title>${title}</title>`);
    expect(html("index.html")).toContain(`<h1>${title}</h1>`);
    expect(html(listing)).toContain(`<h1>${collection}</h1>`);
    expect(html(listing)).toContain(`<a href="${route}">${name}</a>`);
    expect(html(page)).toContain(`<a href="/">${title}</a>`);
    expect(html(page)).toContain(`<h1>${name} · ${title}</h1>`);
    const tab = () => html(page).match(/<title>(.*?)<\/title>/)?.[1]?.trim();
    expect(tab()).toBe(`${name} · ${title}`);
    expect(html(page)).toContain(bold);
    expect(html(page)).toContain(bold.replaceAll("<", "&#x3C;"));

    const renamed = (await lesson("02 Features/06 Names and descriptions"))("text");
    site.write(join(folder, "name.webt"), renamed);
    await buildClean(site.root);
    expect(tab()).toBe(`${renamed} · ${title}`);
    expect(html(page)).toContain(`<h1>${name} · ${title}</h1>`);
    expect(html(listing)).toContain(`<a href="${route}">${renamed}</a>`);
  });

  test(`${lang} downloads match the lessons, reopen in the console and can be packed again`, async () => {
    using parent = testSite();
    const files = await lessonDownloads(lang);
    expect(Object.keys(files)).toEqual(["LICENSE.txt", "NOTICE.txt", id + ".zip", id + "-plugin.zip"]);
    for (const [file, bytes] of Object.entries(files)) {
      const path = join(downloads, file);
      expect(Buffer.compare(bytes, await readFile(path))).toBe(0);
      if (!file.endsWith(".zip")) continue;
      const slot = cartridgeSlot();
      const inserted = await slot.insert(path);
      if (!inserted.ok) throw new Error(file + " · " + inserted.reason);
      const { token, format, hasGuide } = inserted.data;
      const plugin = file.endsWith("-plugin.zip");
      expect(format).toBe(plugin ? 2 : 1);
      expect(hasGuide).toBe(true);
      const name = "copy-" + format;
      if (plugin) expect(await slot.create(parent.root, name, token)).toEqual({ ok: false, reason: "untrusted" });
      const created = await slot.create(parent.root, name, token, plugin);
      if (!created.ok) throw new Error(created.reason);
      const root = created.data;
      expect((await siteGuide({ root, locale: lang }))[0]?.body).toContain(welcome.split("/")[1]!);
      const output = await buildClean(root);
      expect((await readFile(join(output, page), "utf8")).includes("1 min")).toBe(plugin);
      const repacked = join(parent.root, "copy-" + file);
      await packCartridge(root, repacked);
      expect(Buffer.compare(bytes, await readFile(repacked))).toBe(0);
      await expect(packCartridge(root, repacked)).rejects.toThrow();
      expect(Buffer.compare(bytes, await readFile(repacked))).toBe(0);

      const browser = await lesson("04 Cookbook/09 Search articles");
      parent.write(join(name, "_templates/assets/search.js"), browser("js"));
      await packCartridge(root, join(parent.root, "with-script-" + file));
    }
  }, 20000);

  test(`${lang} the file extension notes match both text blocks and webette settings`, async () => {
    using site = testSite(await theme());
    site.write(join(secondFolder, text), (await lesson("04 Cookbook/01 Write a first post"))("md"));
    const source = join(site.root, folder, text);
    await buildClean(site.root);
    const original = site.read(page);
    expect(original).toMatch(/<strong[^>]*>[^<]+<\/strong>/);
    const txt = source.replace(/\.md$/, ".txt");
    await rename(source, txt);
    await buildClean(site.root);
    expect(site.read(page)).toBe(original);
    await rename(txt, source + ".txt");
    await buildClean(site.root);
    expect(site.read(page)).toBe(original);

    const summary = (await lesson("04 Cookbook/01 Write a first post"))("text");
    site.write(join(folder, "description.webt.txt"), summary);
    site.write(join(folder, "draft.webt.txt"));
    await buildClean(site.root);
    expect(site.read(page)).toContain(summary);
    expect(site.read(listing)).not.toContain(summary);
    const base = join(site.root, folder);
    await rename(join(base, "description.webt.txt"), join(base, "description.webt"));
    await buildClean(site.root);
    expect(site.read(listing)).toContain(summary);
    expect(site.read(page)).not.toContain(summary);
    await rename(join(base, "draft.webt.txt"), join(base, "draft.webt"));
    await buildClean(site.root);
    expect(site.exists(page)).toBeFalse();
    await rm(join(base, "draft.webt"));
    await rename(source + ".txt", txt);
    site.write("webette.settings.json", JSON.stringify({ markdown: { treatTxtAsMarkdown: false } }));
    await buildClean(site.root);
    expect(site.read(page)).toContain(`**${emphasis}**`);
  }, 20000);

  test(`${lang} no-code lessons add an image, reorder a collection and preview a draft without publishing it`, async () => {
    using site = testSite(await theme());
    const edit = await lesson("01 Concept/00 Start");
    const contact = await lesson("01 Concept/01 Everything is a folder");
    const addEntry = await lesson("04 Cookbook/01 Write a first post");
    const guide = await lessonSource(join(root, "websites/documentation", fr ? "fr" : "", "04 Cookbook/01 Write a first post"));
    expect(guide).toContain(`href="${imageURL}" download="${imageName}"`);
    const moved = join(collection, "00 " + second);
    site.write(welcome, edit("md"));
    const top = fr ? "Contact" : "My page";
    const contactSlug = fr ? "contact" : "my-page";
    const extra = fr ? "Je réponds le mercredi." : "I reply on Wednesdays.";
    site.write(join(top, text), contact("md"));
    site.write(join(top, fr ? "02 Suite.md" : "02 More.md"), fr ? contact("md", 1) : extra);
    site.write(join(secondFolder, text), addEntry("md"));
    site.write(join(secondFolder, imageName), await readFile(sample));
    site.write(join(secondFolder, "description.webt"), addEntry("text"));
    await buildClean(site.root);
    expect(site.read("index.html")).toContain(edit("md"));
    const contactPath = `${contactSlug}/index.html`;
    const withoutTags = (html: string) => html.replace(/<[^>]+>/g, "");
    const contactPage = site.read(contactPath);
    const visible = withoutTags(contactPage);
    expect(visible).toContain(contact("md"));
    expect(visible.indexOf(extra)).toBeGreaterThan(visible.indexOf(contact("md")));
    if (fr) expect(contactPage).toContain('<strong class="webt-md">mercredi</strong>');
    expect(withoutTags(site.read(page))).not.toContain(extra);
    expect(site.read("index.html")).toContain(`href="/${contactSlug}/"`);
    expect(site.read(listing)).toContain(addEntry("text"));
    const article = site.read(secondPage);
    expect(article).toContain(fr ? 'id="le-salon-jaune"' : 'id="the-first-leaves"');
    expect(article).toContain(fr ? 'alt="Le salon jaune"' : 'alt="Three pots by the window"');
    expect(article.indexOf("<img ")).toBeGreaterThan(article.indexOf("</h2>"));
    const image = article.match(/<img [^>]*src="([^"]+)"/)![1]!;
    expect(site.exists(image)).toBeTrue();
    expect(article).not.toContain(draftLabel);
    expect(site.read(listing)).not.toContain(draftLabel);
    const order = () => {
      const html = site.read(listing);
      return html.indexOf(second) - html.indexOf(`href="${route}"`);
    };
    expect(order()).toBeGreaterThan(0);
    await rename(join(site.root, secondFolder), join(site.root, moved));
    await buildClean(site.root);
    expect(site.exists(secondPage)).toBe(true);
    expect(order()).toBeLessThan(0);
    await rename(join(site.root, moved), join(site.root, secondFolder));
    site.write(join(secondFolder, "draft.webt"));
    await using preview = await site.preview();
    expect(await preview.render()).toEqual({ pages: 5, draftsSkipped: 0 });
    expect(preview.read(secondPage)).toContain(draftLabel);
    expect(preview.read(listing)).toContain(draftLabel);
    expect(preview.read(listing)).toContain(addEntry("text"));
    expect(preview.read(page)).not.toContain(draftLabel);
    expect(preview.exists(image)).toBeTrue();
    expect(await site.build()).toMatchObject({ pages: 4, draftsSkipped: 1 });
    expect(site.exists(secondPage)).toBe(false);
    expect(site.exists(image)).toBeFalse();
    expect(site.read(listing)).not.toContain(second);
    expect(site.read(listing)).not.toContain(draftLabel);

    // Test shows the new address. The files for the host keep the last build until we build again.
    const updated = contact("md").replace(fr ? "bonjour@" : "hello@", "contact@");
    expect(updated).toContain("contact@example.org");
    site.write(join(top, text), updated);
    await preview.render();
    expect(withoutTags(preview.read(contactPath))).toContain(updated);
    expect(preview.exists(secondPage)).toBe(true);
    expect(withoutTags(site.read(contactPath))).toContain(contact("md"));
    expect(site.exists(secondPage)).toBe(false);
    await buildClean(site.root);
    const built = withoutTags(site.read(contactPath));
    expect(built).toContain(updated);
    expect(built).toContain(extra);
    expect(site.exists(page)).toBeTrue();
    expect(site.exists(secondPage)).toBeFalse();
    expect(site.exists("_model/site.json")).toBeFalse();
    expect(site.exists("webette.json")).toBeFalse();
    expect(JSON.parse(site.readModel(entryFile)).route).toBe(route);
    await checkPages(site.output);
  }, 20000);

  const info = fr ? "Infos" : "Info";
  const hours = join(info, fr ? "01 Horaires" : "01 Hours");
  const hoursRoute = fr ? "/infos/horaires/" : "/info/hours/";
  const hoursPage = hoursRoute.slice(1) + "index.html";
  const directions = fr ? "Accès en bus" : "Getting here";

  test(`${lang} Markdown reference links, formatting and anchors render as documented`, async () => {
    const path = "02 Features/01 Augmented Markdown";
    const markdown = await lesson(path);
    const source = await lessonSource(join(root, "websites/documentation", fr ? "fr" : "", path));
    // Read the copyable syntax column, leaving external images out of the fixture.
    const samples = [...source.matchAll(/^\| [^|\n]+ \| `([^`\n]+)` \|$/gm)]
      .map(match => match[1]!).filter(value => /^(?:!?\[|\*|~~|> |- \[)/.test(value) && !value.includes("https:"));
    const fragment = fr ? "acces-en-bus" : "getting-here";
    const sharp = (await loadSharp())!;
    const png = await sharp({ create: { width: 40, height: 20, channels: 3, background: "#286438" } }).png().toBuffer();
    using site = testSite({
      ...await referenceTheme(),
      [join(hours, "name.webt")]: "2027",
      [join(hours, text)]: ["## " + directions, ...samples, markdown("md"), markdown("md", 1), markdown("md", 2)].join("\n\n"),
      [join(hours, fr ? "02 Plan.png" : "02 Map.png")]: png,
      [join(hours, "03 More.md")]: "## " + directions,
      [join("Contact", text)]: "Hello",
      [join(fr ? "Plan" : "Map", text)]: "...",
    });
    await buildClean(site.root);
    const html = site.read(hoursPage);
    for (const tag of ["strong", "em", "del", "blockquote", "table"]) expect(html).toContain("<" + tag + " ");
    expect(html).toContain('type="checkbox"');
    expect(html).toContain("data-footnotes");
    for (const href of ["/" + info.toLowerCase() + "/", hoursRoute, "/contact/", "#" + fragment,
      hoursRoute + "#" + fragment, hoursRoute + "#" + fragment + "-2"]) {
      expect(html).toContain('href="' + href + '"');
    }
    expect(html).toContain('id="' + fragment + '-2"');
    expect(html).toContain('target="_self"');
    expect(html).toContain(fr ? 'title="Plan du parc"' : 'title="Park map"');
    expect(html).toContain("download");
    expect(html).toContain("<img ");
    await checkPages(site.output);
  });
  test(`${lang} template and navigation snippets render a nested plan and a collection menu`, async () => {
    const config = await lesson("03 Reference/04 Site configuration");
    const nav = await lesson("03 Reference/08 Navigation plans");
    const introduction = await lesson("02 Features/04 Navigation and indexes");
    const plan = join(info, "02 Contact/navigation.webt");
    const index = info.toLowerCase();
    const contact = index + "/contact/index.html";
    using site = testSite({
      ...await referenceTheme(),
      "webette.config.ts": config("ts"),
      [join(info, "index/01 Introduction.md")]: introduction("md"),
      "_templates/layout/entry.hbs": "<h1>{{entry.name}}</h1>" + nav("hbs", 2),
      "_templates/partial/navigation-items.hbs": nav("hbs", 1),
      [join(hours, text)]: "## " + directions,
      [plan]: nav("navigation"),
    });
    await buildClean(site.root);
    expect(site.read(index + "/index.html")).toContain(introduction("md"));
    const html = site.read(contact);
    expect(html).toContain(fr ? "Informations pratiques" : "Visitor information");
    expect(html).toContain(fr ? "Heures d’ouverture" : "Opening hours");
    expect(html).toContain(`href="/${index}/"`);
    expect(html).toContain(`href="${hoursRoute}"`);
    site.write(plan, nav("navigation", 1));
    await buildClean(site.root);
    expect(site.read(contact)).toContain(`href="${hoursRoute}"`);
    expect(site.read(contact)).not.toContain(`href="/${index}/"`);
    site.write("_templates/layout/entry.hbs", nav("hbs"));
    await buildClean(site.root);
    expect(site.read(hoursPage)).toContain('aria-current="page"');
  }, 15000);

  test(`${lang} the plugin renders a page and filters entries without publishing the model`, async () => {
    const plugin = await lesson("03 Reference/10 Write a plugin");
    const config = await lesson("03 Reference/04 Site configuration");
    const tags = (await lesson("02 Features/11 Tags and dates"))("text");
    const filter = plugin("js", 1) + '\nawait ctx.writeOutput("tags.json", JSON.stringify({ matches: matches.map(e => e.route), labels }))';
    using site = testSite({
      ...await theme(),
      [join(folder, "tag.webt")]: tags,
      [join(secondFolder, text)]: "Second entry",
      [join(secondFolder, "tag.webt")]: fr ? "markdown" : "kitchen",
      [join(collection, "03 Unlisted", text)]: "Unlisted entry",
      [join(collection, "03 Unlisted/tag.webt")]: tags,
      [join(collection, "03 Unlisted/unlisted.webt")]: "",
      "webette.config.ts": config("ts").replace("export default {", "export default {\n" + plugin("ts")),
      "_plugins/credits/README.md": plugin("md"),
      "_plugins/credits/credits.js": plugin("js").replace("async onGeneratePages(site, ctx) {", "$&\n" + filter),
    });
    await buildClean(site.root);
    expect(site.read("credits.txt")).toBe("Archives");
    expect(site.read("credits/index.html")).toContain(fr ? "<h1>Crédits</h1>" : "<h1>Site credits</h1>");
    expect(site.exists("webette.json")).toBeFalse();
    expect(JSON.parse(site.read("tags.json"))).toEqual({ matches: [route], labels: tags.split("\n").sort() });
  });
  const addPlugin = async (site: { root: string }, plugin: string) => {
    const target = join(site.root, "_plugins", plugin);
    await mkdir(target, { recursive: true });
    await copySite(join(root, "plugins", plugin), target);
  };

  test(`${lang} the home page leads to a reading list and RSS contains only the chosen collection`, async () => {
    const home = await lesson("04 Cookbook/02 Change the home page");
    const links = await lesson("04 Cookbook/03 Make a reading list");
    const rss = await lesson("04 Cookbook/04 Offer an RSS feed");
    const summary = (await lesson("02 Features/06 Names and descriptions"))("text", 1);
    const list = fr ? "liens" : "links";
    using site = testSite(await referenceTheme());
    const source = (path: string) => readFile(join(site.root, path), "utf8");
    const wrapper = "_templates/wrapper/wrapper.hbs";
    const config = "webette.config.ts";
    site.write(fr ? "Liens/01 Liens.md" : "Links/01 Links.md", links("md"));
    site.write(welcome, links("md", 1));
    site.write(join(hours, text), "## " + directions);
    site.write(join(hours, "description.webt"), summary);
    site.write("_templates/layout/home.hbs", home("hbs"));
    site.write(config, (await source(config))
      .replace('"templates": {', '"templates": {\n' + home("ts"))
      .replace("export default {", "export default {\n" + rss("ts")));
    site.write("webette.settings.json", '{"site":{"url":"https://example.org"}}');
    site.write(wrapper, (await source(wrapper)).replace("</head>", rss("html") + "\n</head>"));
    await addPlugin(site, "rss");
    await buildClean(site.root);
    await checkPages(site.output, "example.org");
    expect(site.read("index.html")).toContain(`href="/${info.toLowerCase()}/">${info}</a>`);
    expect(site.read("index.html").match(new RegExp(`href="/${list}/"`, "g"))).toHaveLength(2);
    expect(site.read(`${list}/index.html`)).toContain(`href="${hoursRoute}#${fr ? "acces-en-bus" : "getting-here"}"`);
    expect(site.read(hoursPage)).toContain('href="/feed.xml"');
    expect(site.read("feed.xml")).toContain(`https://example.org${hoursRoute}`);
    expect(site.read("feed.xml")).toContain(summary);
    expect(site.read("feed.xml")).not.toContain(`https://example.org/${list}/`);
  }, 15000);

  test(`${lang} tag links and plugin dates work in both the collection and the site`, async () => {
    const tags = await lesson("05 Developers/06 Tags in templates");
    const plugins = await lesson("02 Features/10 Plugins");
    const helper = await lesson("03 Reference/07 Template helpers");
    const tag = fr ? "texte" : "seedlings";
    using site = testSite(await theme());
    const config = "webette.config.ts";
    const settings = await readFile(join(site.root, config), "utf8");
    await addPlugin(site, "entry-dates");
    site.write(config, settings.replace("export default {", "export default {\n" + plugins("ts")));
    site.write(join(folder, "tag.webt"), tags("text"));
    site.write(join(folder, "created.webt"), "2025-03-08");
    site.write(join(folder, "updated.webt"), "2025-03-15T12:30:00+01:00");
    site.write("_templates/layout/entry.hbs", tags("hbs") + tags("hbs", 5));
    await buildClean(site.root);
    expect(site.read(page)).toContain(`<span>#${tag}</span>`);
    expect(site.exists("tag/index.html")).toBe(false);
    const data = JSON.parse(site.readModel(entryFile));
    expect(data.createdAt).toBe("2025-03-08T00:00:00.000Z");
    expect(data.updatedAt).toBe("2025-03-15T11:30:00.000Z");
    expect(site.read(page)).toContain(`<time datetime="${data.createdAt}">`);

    site.write(config, settings.replace('"generatePages": false', '"generatePages": true'));
    site.write("_templates/layout/tag-index.hbs", tags("hbs", 1));
    site.write("_templates/layout/tag-page.hbs", tags("hbs", 2));
    site.write("_templates/layout/entry.hbs", "<h1>{{entry.name}}</h1>" + tags("hbs", 3));
    site.write("_templates/layout/index.hbs", "<h1>{{site.title}}</h1>{{#if collection}}" + helper("hbs", 2) + "{{/if}}");
    await buildClean(site.root);
    expect(site.read(page)).toContain(`href="/${collectionSlug}/tag/${tag}/"`);
    expect(site.read(listing)).toContain(`href="${route}"`);
    for (const prefix of ["", collectionSlug + "/"]) {
      expect(site.read(prefix + "tag/index.html")).toContain(`href="/${prefix}tag/${tag}/"`);
      expect(site.read(`${prefix}tag/${tag}/index.html`)).toContain(`href="${route}"`);
    }
    await checkPages(site.output);

    site.write(config, settings.replace(/"tags":\s*\{[^}]*\}/, tags("ts", 1)));
    site.write("_templates/layout/entry.hbs", "<h1>{{entry.name}}</h1>" + tags("hbs", 4));
    site.write("Contact/tag.webt", tag);
    site.write(join("Contact", text), "Contact");
    await buildClean(site.root);
    expect(site.exists("tag/index.html")).toBe(false);
    expect(site.read(page)).toContain(`href="/${collectionSlug}/tag/${tag}/"`);
    expect(site.read("contact/index.html")).toContain(`<span>#${tag}</span>`);
    await checkPages(site.output);
  }, 15000);
  test(`${lang} one photo can be shown inline, reused by reference and rendered at a chosen size`, async () => {
    const collection = "Photos";
    const folder = join(collection, fr ? "Intérieurs" : "Interiors");
    const secondFolder = "Gallery";
    const entrySlug = fr ? "interieurs" : "interiors";
    const listing = "photos/index.html";
    const page = `photos/${entrySlug}/index.html`;
    const secondPage = "gallery/index.html";
    const entryFile = `entries/photos/${entrySlug}.json`;
    const images = await lesson("02 Features/02 Images");
    const picture = await lesson("05 Developers/05 Media in templates");
    const cover = await lesson("02 Features/07 Collection assets");
    const reuse = await lesson("02 Features/08 Reuse a block");
    const media = await lesson("03 Reference/09 Media settings");
    const helper = await lesson("03 Reference/07 Template helpers");
    const sharp = (await loadSharp())!;
    const photo = fr
      ? await readFile(sample)
      : await sharp({ create: { width: 1100, height: 800, channels: 3, background: "#286438" } }).jpeg().toBuffer();
    const index = "_templates/layout/index.hbs";
    const config = "webette.config.ts";
    using site = testSite(await referenceTheme());
    const settings = await readFile(join(site.root, config), "utf8");
    const layout = await readFile(join(site.root, index), "utf8");
    site.write(config, settings.replace("export default {", "export default {\n" + picture("ts")));
    site.write(index, layout.replace("{{#each entries}}", cover("hbs") + "\n{{#each entries}}"));
    const alt = fr ? "Des fauteuils jaunes autour d’une table ronde" : "Three pots by the window";
    site.write(join(collection, "_assets", fr ? "01 Le salon jaune.webp" : `01 ${alt}.jpg`), photo);
    site.write(join(folder, text), images("md"));
    site.write(join(folder, fr ? imageName : "02 Photo.jpg"), photo);
    site.write(join(secondFolder, text), reuse("md") + "\n\n" + reuse("md", 1));
    await buildClean(site.root);
    expect(site.read(page).match(/<img /g)).toHaveLength(1);
    expect(site.read(page)).toContain(`alt="${alt}"`);
    expect(site.read(listing)).toContain("@medium.webp");
    expect(site.read(listing)).toContain(`alt="${fr ? "Le salon jaune" : alt}"`);
    expect(site.read("index.html")).not.toContain("<img");
    const variants = JSON.parse(site.readModel(entryFile)).blocks[1].content.variants;
    const variant = (name: string) => variants.find((v: { name: string }) => v.name === name);
    const original = variant("default").route;
    expect(site.read(secondPage)).toContain(`src="${original}"`);
    expect(site.read(secondPage)).toContain(`href="${original}"`);
    if (fr) expect(variant("large").width).toBe(1440);
    else expect(variant("large").aliasOf).toBe("default");
    expect(variant("medium").width).toBe(960);
    await checkPages(site.output);

    site.write(config, settings.replace("export default {", "export default {\n" + media("ts")));
    site.write(join(secondFolder, text), "...");
    site.write(join(secondFolder, "03 reference.webt"), reuse("reference"));
    site.write(join(folder, text), images("md", 1));
    await buildClean(site.root);
    expect(site.read(page)).toContain("<figcaption>");
    expect(site.read(secondPage).match(/<img /g)).toHaveLength(1);
    expect(site.read(secondPage)).toContain(`src="${original}"`);
    site.write("_templates/layout/entry.hbs", helper("hbs", 3));
    await buildClean(site.root);
    expect(site.read(page)).toContain(`src="${variant("medium").route}"`);
    expect(site.read(page)).toContain(fr ? "Carte postale de 1964." : "Planting day");
  }, 20000);

  test(`${lang} the wrapper names collection indexes with and without their own blocks`, async () => {
    const templates = await lesson("03 Reference/06 Template context");
    using site = testSite({
      "_templates/wrapper/wrapper.hbs": templates("hbs"),
      "News/name.webt": "Updates",
      "News/index/01 Intro.md": "News",
      "News/May/01 Text.md": "May",
      "Info/name.webt": "About us",
      "Info/Contact/01 Text.md": "Contact",
      "Archive/unlisted.webt": "",
      "Archive/April/01 Text.md": "April",
    });
    await site.build();
    const title = (path: string) => site.read(path + "index.html")
      .match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim().replace(/\s+/g, " ");
    expect(title("")).toBe("Test");
    expect(title("news/")).toBe("Updates · Test");
    expect(title("news/may/")).toBe("May · Test");
    expect(title("info/")).toBe("About us · Test");
    expect(title("archive/")).toBe(fr ? "Accès refusé · Test" : "Access denied · Test");
    expect(title("archive/april/")).toBe("April · Test");
  });

  test(`${lang} the wrapper loads a browser script and links to the previous and next entries`, async () => {
    const templates = await lesson("03 Reference/06 Template context");
    const helper = await lesson("03 Reference/07 Template helpers");
    const assets = await lesson("06 Themes/01 Theme assets");
    const browser = await lesson("04 Cookbook/09 Search articles");
    expect(templates("hbs")).toContain(assets("hbs"));
    using site = testSite({
      ...await theme(),
      [join(hours, text)]: "## " + directions,
      [join(secondFolder, text)]: "...",
      "_templates/wrapper/wrapper.hbs": templates("hbs").replace("</head>", assets("hbs", 1) + "\n</head>"),
      "_templates/assets/search.js": browser("js"),
      "_templates/layout/entry.hbs": "<h1>{{displayName entry}}</h1>" + templates("hbs", 1),
      "_templates/layout/index.hbs": "<h1>{{site.title}}</h1>" + helper("hbs"),
    });
    await buildClean(site.root);
    expect(site.read(page)).toContain('href="/assets/style.css"');
    expect(site.read(page)).toContain('src="/assets/search.js"');
    expect(site.read("assets/search.js")).toBe(browser("js"));
    expect(site.read("index.html")).toContain(`href="${hoursRoute}"`);
    expect(site.read(page)).toContain(`href="${secondRoute}"`);
    expect(site.read(secondPage)).toContain(`href="${route}"`);
    await checkPages(site.output);
  });
  test(`${lang} the theme searches the shared model without a plugin or a second index`, async () => {
    const search = await lesson("04 Cookbook/09 Search articles");
    const model = await lesson("03 Reference/11 Model and history");
    const files = await theme();
    const layout = new TextDecoder().decode(files["_templates/layout/index.hbs"]);
    const entryLayout = new TextDecoder().decode(files["_templates/layout/entry.hbs"]);
    using site = testSite({
      ...files,
      [join(secondFolder, text)]: model("md"),
      [join(folder, "tag.webt")]: fr ? "exemple" : "example",
      "webette.settings.json": JSON.stringify({ site: { publicModel: true } }),
      "_templates/layout/entry.hbs": entryLayout.replace("{{> blocks}}", model("hbs")),
      "_templates/layout/index.hbs": layout.replace("{{#menu}}", search("hbs") + "\n{{#menu}}"),
      "_templates/assets/search.js": search("js"),
    });
    const entries = (files: { read(path: string): string }) =>
      JSON.parse(files.read("webette.json")).collections.find((c: { slug: string }) => c.slug === collectionSlug)?.entries ?? [];
    const first = { name: fr ? "Mon entrée" : "My entry", route };
    await buildClean(site.root);
    expect(entries(site)).toMatchObject([first, { name: second, route: secondRoute }]);
    expect(entries(site)[0].tags).toEqual([fr ? "exemple" : "example"]);
    expect(entries(site)[1].passages[1]).toEqual(JSON.parse(model("json")));
    const entry = {
      ...entries(site)[1], name: "Café", tags: ["été"],
      blocks: [{ type: "folder", subBlocks: [{ type: "video", name: "Départ" }] }],
    };
    const textOf = (source: string) => new Function("entry", source + "\nreturn searchText(entry)")(entry);
    const filter = search("js").split("async function startSearch")[0]!;
    const full = textOf(filter);
    expect(full).toContain("cafe");
    expect(full).toContain("ete");
    expect(full).toContain("depart");
    expect(full).toContain(fr ? "acces en bus" : "by bus");
    expect(textOf(filter.split("function searchText")[0] + search("js", 1))).toBe("cafe ete");
    expect(site.exists("entries.json")).toBeFalse();
    expect(site.read("index.html")).toContain("hidden data-entries");
    expect(site.read("index.html")).toContain('src="/assets/search.js"');
    expect(site.read(listing)).not.toContain("data-entries");
    expect(site.read("assets/search.js")).toBe(search("js"));
    expect(search("js")).toContain('fetch("/webette.json"');
    expect(search("js")).toContain("...model.rootEntries");
    expect(search("js")).toContain("model.collections.flatMap");
    expect(site.read("index.html")).toContain(`href="/${collectionSlug}/"`);
    site.write(join(secondFolder, "unlisted.webt"));
    site.write(join(collection, "03 Draft/draft.webt"));
    site.write(join(collection, "03 Draft/01 Text.md"), "Still a draft.");
    await using preview = await site.preview({ includeDrafts: true });
    await preview.render();
    expect(entries(preview)).toMatchObject([first]);
    expect(entries(site)).toHaveLength(2);
    site.write(join(folder, "name.webt"), "Café");
    await buildClean(site.root);
    expect(entries(site)).toMatchObject([{ name: "Café", route }]);
    expect(site.exists(secondPage)).toBeTrue();
    site.write(join(collection, "unlisted.webt"));
    await buildClean(site.root);
    expect(entries(site)).toEqual([]);
    site.write("webette.settings.json", JSON.stringify({ site: { publicModel: false } }));
    await buildClean(site.root);
    expect(site.exists("webette.json")).toBeFalse();
    expect(site.read("index.html")).not.toContain("data-entries");
    expect(site.read("index.html")).not.toContain('src="/assets/search.js"');
  }, 15000);
}
