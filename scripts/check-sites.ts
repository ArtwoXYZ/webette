/** Check the downloads and public sites. --package also keeps each site's ZIP. */
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cartridgeSlot, packFiles } from "../packages/app/src/shared/cartridge";
import { siteGuide } from "../packages/app/src/shared/site-guide";
import { createPreviewBuilder } from "../packages/engine/src/core/build";
import { testLogger } from "../packages/engine/src/core/test-site";
import { Journey } from "../starters/game/_templates/assets/journey.js";
import { buildClean, copySite, publicPath } from "./site-build";
import { t } from "../packages/engine/src/logging/i18n";
import { makeSearch, searchTopics } from "../websites/documentation/_templates/assets/js/search.js";
import { lessonDownloads } from "./package-manual";
import { assets, buildDownloads, demos, folderContents, plugins, starters } from "./package-hub";

export async function checkPages(output: string, host = "local.test") {
  const origin = "https://" + host;
  const files = new Set([...new Bun.Glob("**/*").scanSync({ cwd: output, onlyFiles: true })]
    .map(file => file.replaceAll("\\", "/")).filter(publicPath));
  const pages = new Map<string, Set<string>>();
  const links: { from: string; url: string }[] = [];
  const outgoing: { from: string; target: URL }[] = [];
  assert(files.has("index.html") && files.has("404.html"), "Missing home or error page");
  for (const file of files) {
    if (file.endsWith(".css")) {
      const css = await Bun.file(join(output, file)).text();
      for (const [, double, single, plain] of css.matchAll(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^\s"')]+))\s*\)/gi)) {
        const url = double ?? single ?? plain;
        if (url && !url.startsWith("#")) links.push({ from: file, url });
      }
    }
    if (!file.endsWith(".html")) continue;
    const html = await Bun.file(join(output, file)).text();
    const ids = new Set<string>();
    let headings = 0;
    new HTMLRewriter()
      .on("[id]", { element(el) {
        const id = el.getAttribute("id")!;
        assert(!ids.has(id), `Duplicate id #${id} in ${file}`);
        ids.add(id);
      } })
      .on("h1", { element: () => { headings++; } })
      .on("[href], [src], [poster]", { element(el) {
        for (const attr of ["href", "src", "poster"]) {
          const url = el.getAttribute(attr);
          if (url !== null) links.push({ from: file, url: url.replaceAll("&amp;", "&") });
        }
      } })
      .on("[srcset]", { element(el) {
        for (const candidate of el.getAttribute("srcset")!.split(/,\s+/)) {
          const url = candidate.trim().split(/\s+/)[0]!;
          links.push({ from: file, url: url.replaceAll("&amp;", "&") });
        }
      } })
      .on('meta[property="og:image"], meta[name="twitter:image"], meta[name="msapplication-TileImage"]', {
        element(el) {
          const url = el.getAttribute("content") ?? "";
          links.push({ from: file, url: url.replaceAll("&amp;", "&") });
        },
      })
      .transform(html);
    assert.equal(headings, 1, `Expected one heading in ${file}`);
    assert(/<title>[^<]+<\/title>/i.test(html), `Missing title in ${file}`);
    assert(/<html[^>]+lang=["'][^"']+/i.test(html), `Missing language in ${file}`);
    pages.set(file, ids);
  }
  for (const { from, url } of links) {
    const message = `${from} → ${url.slice(0, 160)}`;
    assert(url && url !== "#", `Empty link: ${message}`);
    if (/^(?:mailto:|tel:|data:)/i.test(url)) continue;
    const target = new URL(url, origin + "/" + from);
    assert(["https:", "http:"].includes(target.protocol), `Unresolved link: ${message}`);
    if (target.host !== host) {
      outgoing.push({ from, target });
      continue;
    }
    let file = decodeURIComponent(target.pathname.slice(1));
    if (!file || file.endsWith("/")) file += "index.html";
    if (!files.has(file) && files.has(file + "/index.html")) file += "/index.html";
    assert(files.has(file), `Missing file: ${message}`);
    if (target.hash && pages.has(file)) {
      assert(pages.get(file)!.has(decodeURIComponent(target.hash.slice(1))), `Missing anchor: ${message}`);
    }
  }
  // webette puts a directory guard at assets/index.html and in each media folder.
  const routes = [...pages.keys()].filter(file => !file.startsWith("assets/") && /(^|\/)index\.html$/.test(file))
    .map(file => "/" + file.slice(0, -"index.html".length));
  const external = new Set(outgoing.map(link => link.target.href));
  return { pages: pages.size, links: links.length, external, routes, outgoing, files };
}

/** Check folder order, page addresses and drafts on a real starter. */
async function checkJournal(root: string, out: string) {
  const home = () => Bun.file(join(out, "index.html")).text();
  const before = await home();
  assert.match(before, /À propos<\/a>\s*<a [^>]+>Notes<\/a>/);
  assert(before.includes("Salon de réception"));
  assert(!before.includes("Vol de nuit"));
  assert(!(await Bun.file(join(out, "notes/vol-de-nuit/index.html")).exists()));

  const notes = join(root, "01 Notes");
  await rename(join(root, "02 Notes"), notes);
  await rename(join(root, "01 À propos"), join(root, "02 À propos"));
  await rename(join(notes, "02 Salon de réception"), join(notes, "02 Salon de thé"));
  await rm(join(notes, "03 Vol de nuit/draft.webt"));
  await buildClean(root);
  const after = await home();
  assert.match(after, /Notes<\/a>\s*<a [^>]+>À propos<\/a>/);
  assert(after.includes('href="/notes/salon-de-the/"') && after.includes("Salon de thé"));
  assert(!after.includes("Salon de réception"));
  assert(!(await Bun.file(join(out, "notes/salon-de-reception/index.html")).exists()));
  assert(after.includes('href="/notes/vol-de-nuit/"') && after.includes("Vol de nuit"));
  await checkPages(out);
}

/** Follow every choice in the shipped story with the reader's own navigation. */
async function checkGame(root: string) {
  const html = await Bun.file(join(root, "index.html")).text();
  assert(!/showSceneMap|data-action="map"|\.txt:\d+|"_guide"/.test(html), "Author tools in the public game");
  const script = html.match(/<script id="story" type="application\/json">([\s\S]+?)<\/script>/)?.[1];
  assert(script, "Missing story");
  const story = JSON.parse(script);
  for (const [, file] of script.matchAll(/"(assets\/media\/[^"]+)"/g)) {
    assert(await Bun.file(join(root, decodeURIComponent(file!))).exists(), "Missing game media: " + file);
  }
  for (const lang of ["en", "fr"]) {
    const { scenes } = story[lang];
    const endings = new Set<string>(), visited = new Set<string>();
    let paths = 0;
    function walk(reader: Journey) {
      do {
        assert(reader.visits.length <= scenes.length, "Unexpected loop in The Night Line");
        visited.add(reader.here.scene.name);
      } while (reader.advance());
      if (reader.ending) {
        endings.add(reader.ending);
        paths++;
        return;
      }
      assert(reader.choices.length, "Missing choice");
      for (const i of reader.choices.keys()) {
        const branch = Journey.restore(scenes, reader.bookmark())!;
        assert(branch.advance(i));
        walk(branch);
      }
    }
    walk(new Journey(scenes));
    assert.equal(visited.size, 8);
    assert.equal(paths, 8);
    assert.equal(endings.size, 3);
  }
}

/** Try the theme shipped in each ZIP, after the checks on its original files. */
async function checkDraftLabels(root: string, id: string) {
  const game = id === "game";
  const folder = game ? "Extra" : "Sample/01 Extra";
  const label = ["carnet", "portfolio", "game"].includes(id) ? "Brouillon" : "Draft";
  const marker = join(root, folder, "draft.webt");
  await Bun.write(join(root, folder, "01 Text.md"), "An unfinished entry.");
  await Bun.write(marker, "");
  await using preview = await createPreviewBuilder(root, { verbose: false }, testLogger);
  const entry = game ? "extra" : "sample/extra";
  const check = async (draft: boolean) => {
    await preview.render();
    for (const route of game ? [entry] : [entry, "sample"]) {
      const html = await Bun.file(join(preview.outputDir, route, "index.html")).text();
      let text = "";
      new HTMLRewriter().on("main .draft", { text(chunk) { text += chunk.text; } }).transform(html);
      assert.equal(text.includes(label), draft, `${id}: wrong draft label on /${route}/`);
    }
  };
  await check(true);
  await rm(marker);
  await check(false);
}

async function downloads(temp: string) {
  const generated = join(temp, "generated");
  await buildDownloads(generated);
  for (const id of demos) {
    const demoFiles = (root: string) => [...new Bun.Glob(id + "/**/*").scanSync({ cwd: root, onlyFiles: true })].sort();
    assert.deepEqual(demoFiles(assets), demoFiles(generated), `Stale ${id} demo. Run bun run package:hub`);
  }
  for (const file of new Bun.Glob("**/*").scanSync({ cwd: generated, onlyFiles: true })) {
    const bytes = await Bun.file(join(generated, file)).bytes();
    const published = await Bun.file(join(assets, file)).bytes();
    assert(Buffer.from(bytes).equals(published), `Stale ${file}. Run bun run package:hub`);
  }
  for (const id of starters) {
    const slot = cartridgeSlot();
    const label = await slot.insert(join(assets, "downloads", `starter-${id}.zip`));
    if (!label.ok) throw new Error(`${id}: ${label.reason}`);
    assert.equal(label.data.id, id);
    if (id === "portfolio" || id === "game") {
      assert.equal(label.data.format, 2);
      assert(label.data.hasGuide);
      assert.deepEqual(label.data.plugins, id === "game" ? ["visual-novel"] :
        ["entry-dates", "image-color", "media-covers", "site-logo"]);
      assert.deepEqual(await slot.create(temp, id, label.data.token), { ok: false, reason: "untrusted" });
    } else assert.equal(label.data.format, 1);
    const site = await slot.create(temp, id, label.data.token, label.data.format === 2);
    if (!site.ok) throw new Error(`${id}: ${site.reason}`);
    const root = site.data;
    const out = await buildClean(root);
    const { pages, links, routes } = await checkPages(out);
    console.log(`${id}: ${pages} pages, ${links} references`);
    const shared = Bun.file(join(out, "webette.json"));
    assert.equal(await shared.exists(), id === "portfolio" || id === "guide", "Unexpected sharing setting for " + id);
    if (id === "guide") {
      const lesson = (await shared.json()).collections[0].entries[0];
      assert.equal(lesson.passages[1].id, "gather-your-materials");
      assert(lesson.passages[1].text.includes("pencil and a ruler"));
      assert((await Bun.file(join(out, "index.html")).text()).includes('src="/assets/search.js"'));
    }
    if (id === "portfolio") {
      assert.equal(routes.length, 10);
      const projects = (await shared.json()).collections[0].entries;
      assert.equal(projects.length, 6);
      assert.equal(projects[3].blocks[0].name, "La danseuse fait tourner sa robe");
      assert(projects[3].tags.includes("Cinéma"));
      assert(projects[3].passages[0].text.includes("Lumière"));
      const source = await Bun.file(join(root, "_starter/SOURCES.md")).text();
      const files = await folderContents(root);
      assert.equal(Object.keys(files).filter(name => /^Projets\/[^/]+\/Sources\.md$/.test(name)).length, 6);
      const works = new Set<string>();
      for (const [name, content] of Object.entries(files)) {
        if (!name.endsWith("/Sources.md")) continue;
        const links = [...new TextDecoder().decode(content).matchAll(/\]\((https?:\/\/[^)]+)\)/g)];
        assert(links.length && links.every(([, url]) => source.includes(url!)), name);
        for (const [, url] of links) works.add(url!);
      }
      assert.equal(works.size, 15, "Each work in Mica should have a source");
    }
    if (id === "carnet") await checkJournal(root, out);
    if (id === "blog") {
      await Bun.write(join(root, "Posts/01 My first post/01 Hello.txt"), "My own first post.");
      await buildClean(root);
      assert((await Bun.file(join(out, "index.html")).text()).includes("My first post"));
      assert((await Bun.file(join(out, "posts/my-first-post/index.html")).text()).includes("My own first post."));
    }
    if (id === "game") {
      assert.deepEqual(routes, ["/"]);
      assert((await siteGuide({ root, locale: "fr" }))[0]?.body.includes("01 Le billet.txt"));
      assert((await siteGuide({ root, locale: "en" }))[0]?.body.includes("01 The ticket.txt"));
      await checkGame(out);
    }
    await checkDraftLabels(root, id);
  }
  for (const id of plugins) {
    const result = await cartridgeSlot().insert(join(assets, "downloads", `plugin-${id}.zip`));
    assert(!result.ok, "Plugin ZIP accepted as a starter");
  }
}

/** Each translation is a real page, even when scripts or motion are disabled. */
async function checkLanguages(output: string, host: string, paths: string[]) {
  const origin = "https://" + host;
  const routes = new Set<string>();
  const translated: Record<string, string> = host === "webette.org" ? {
    "/features/": "/fr/fonctionnalites/",
    "/how-webette-is-made/": "/fr/fabrication/",
  } : {};
  for (const en of paths.filter(path => !path.startsWith("/fr/"))) {
    const fr = translated[en] ?? "/fr" + en;
    for (const [lang, route, other] of [["en", en, fr], ["fr", fr, en]] as const) {
      const file = join(output, route, "index.html");
      const html = await Bun.file(file).text();
      assert(html.includes(`<html lang="${lang}">`), file);
      assert(html.includes(`rel="canonical" href="${origin}${route}"`), file);
      assert(html.includes(`hreflang="en" href="${origin}${en}"`), file);
      assert(html.includes(`hreflang="fr" href="${origin}${fr}"`), file);
      assert.equal(html.match(/<meta name="description"/g)?.length, 1, file);
      assert.equal(html.match(/class="language"[^>]+href="([^"]+)"/)?.[1], other, file);
      routes.add(origin + route);
      if (host === "webette.org") {
        assert(html.includes('<script src="/assets/js/konami.js" defer>'), file);
        assert(html.includes('class="music-stop" hidden'), file);
        assert(!html.includes("console-theme.js"), "Wait for the code before loading music");
        if (en === "/features/") {
          for (const id of ["portfolio", "blog", "game"]) {
            const prefix = lang === "fr" ? "/fr" : "";
            assert(html.includes(`href="https://hub.webette.org${prefix}/starters/${id}/"`), file);
            assert(html.includes(`src="/assets/cartridge/${id}.png"`), file);
          }
          assert(!html.includes(".zip"), "Show the cartridge before offering a download");
        }
      }
      if (host === "webette.org" && en === "/") {
        assert.match(html, /class="stage" data-scene="done"/);
        assert.match(html, /class="stage-pause"[^>]+hidden/);
        assert.match(html, /<script src="\/assets\/js\/stage.js" defer>/);
        for (const kind of ["portfolio", "blog", "journal"]) {
          assert(html.includes(`name="example" value="${kind}" aria-describedby="${kind}-story"`), file);
          assert(html.includes(`id="${kind}-story"`), file);
          assert(html.includes(`class="stage-desk stage-desk--${kind}"`), file);
        }
        const [demo, get] = html.split('id="get"');
        assert(demo && !/href="[^"]+\.zip"/i.test(demo), "Keep the examples on the page");
        assert(get?.includes('href="https://github.com/ArtwoXYZ/webette/releases/tag/nightly"'), file);
        assert(html.includes(lang === "fr" ? "app-console-fr.png" : "app-console.png"), file);
        assert(html.includes('<script src="/assets/js/folders.js" defer>'), file);
        assert(html.includes('<script src="/assets/js/console.js" defer>'), file);
        for (const key of ["test", "build", "host"]) {
          const image = `/assets/images/app-${key}${lang === "fr" ? "-fr" : ""}.jpg`;
          assert(html.includes(`href="${image}" title="`), file);
          assert(await Bun.file(join(output, image)).exists(), image);
        }
        for (const example of ["order", "rename", "draft"]) {
          assert.equal(html.split(`class="how how--${example}"`).length, 2, file);
        }
        assert.equal(html.match(/<figcaption hidden>/g)?.length, 3, file);
        const rootDir = "/home/artwo/" + (lang === "fr" ? "mon-site" : "my-site");
        for (const key of ["initialBuild", "listening", "stopHint", "rebuildSuccess"]) {
          const message = t(lang, `serve.${key}`, { rootDir, url: "http://localhost:4173" });
          assert(html.includes(message), `Terminal text is out of sync in ${file}: ${message}`);
        }
        assert(!/<audio|<video/.test(html), "The home page must work silently");
      }
    }
  }
  assert.deepEqual(paths.map(path => origin + path).sort(), [...routes].sort(), "Unpaired translation");
  const sitemap = await Bun.file(join(output, "sitemap.xml")).text();
  const listed = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url!);
  assert.deepEqual(listed.sort(), [...routes].sort(), "The sitemap must include each translation once");
}

/** The same cartridge should arrive from the catalogue, shelf or detail page. */
async function checkHub(output: string) {
  const page = (route: string) => Bun.file(join(output, route, "index.html")).text();
  const links = (html: string) =>
    [...html.matchAll(/href="\/assets\/downloads\/([^"]+\.zip)" download/g)].map(match => match[1]!).sort();
  const files: string[] = [];
  for (const [kind, ids] of [["starter", starters], ["plugin", plugins]] as const) {
    const names = ids.map(id => `${kind}-${id}.zip`).sort();
    files.push(...names);
    for (const locale of ["/", "/fr/"]) {
      const section = locale + kind + "s/";
      const shelf = await page(section);
      assert.deepEqual(links(shelf), names, section);
      if (kind === "starter") {
        assert.equal(shelf.match(/class="cartridge"/g)?.length, starters.length, section);
        assert(shelf.includes('href="/assets/cartridge/cartridge.css"'), section);
      }
      for (const id of ids) {
        const path = section + id + "/";
        const html = await page(path);
        assert.deepEqual(links(html), [`${kind}-${id}.zip`], path);
        if (kind === "starter") {
          assert(shelf.includes(`src="/assets/previews/${id}.png"`), section);
          assert(html.includes('class="cartridge-slot loaded"'), path);
          assert(html.includes('class="socket-front"'), path);
          if (demos.includes(id)) {
            const link = `href="/assets/${id}/"`;
            assert(html.includes(link) && shelf.includes(link), path);
          } else assert(html.includes(`href="/assets/previews/${id}.png"`), path);
          assert.match(html, /<img [^>]+alt="[^"\s][^"]+"/, path);
        } else {
          assert.match(html, /<pre>\s*\S/, path);
        }
      }
    }
  }
  for (const locale of ["/", "/fr/"]) {
    assert.deepEqual(links(await page(locale)), files.sort(), "Missing or duplicate download in " + locale);
  }
  for (const file of files) {
    const built = await Bun.file(join(output, "assets/downloads", file)).bytes();
    const zip = await Bun.file(join(assets, "downloads", file)).bytes();
    assert(Buffer.from(built).equals(zip), `Broken ZIP on the hub: ${file}`);
  }
  assert((await page("/assets/portfolio")).includes('data-route="/assets/portfolio/projets/see-america/"'));
  assert((await page("/assets/portfolio")).includes('data-model="/assets/portfolio/webette.json"'));
  assert(await Bun.file(join(output, "assets/portfolio/webette.json")).exists());
  await checkGame(join(output, "assets/game"));
  for (const id of demos) {
    const demo = "/assets/" + id;
    assert((await page(demo)).includes('<meta name="robots" content="noindex">'));
    for (const file of new Bun.Glob("**/index.html").scanSync({ cwd: join(output, demo) })) {
      const html = await Bun.file(join(output, demo, file)).text();
      for (const [, url] of html.matchAll(/(?:href|src|poster|data-motion|data-route|data-model)="(\/[^"]*)"/g)) {
        assert(url!.startsWith(demo + "/"), `Link leaves ${id} demo: ${file} → ${url}`);
      }
    }
  }
}

/** Check what a reader can reach by search, by lesson and by switching languages. */
async function checkManual(output: string, routes: string[]) {
  const page = (route: string) => Bun.file(join(output, route, "index.html")).text();
  const manual = await Bun.file(join(output, "webette.json")).json();
  const start = await page("/fr/concept/start/");
  assert(start.includes("«\u00a0Bienvenue sur mon site.\u00a0»"), "Keep both French quotes with their words");
  assert(start.includes("Mon entrée</strong>\u202f?"), "Keep punctuation with inline text");
  assert(start.includes("Bienvenue sur mon premier site avec webette !\n</code>"), "Preserve spaces in the copyable example");
  const topics = routes.filter(route => /^\/(?!fr\/)[^/]+\/[^/]+\/$/.test(route));
  for (const locale of ["en", "fr"] as const) {
    const fr = locale === "fr";
    const prefix = fr ? "/fr" : "";
    const data = searchTopics(manual, locale);
    assert(!await Bun.file(join(output, "assets/search-" + locale + ".json")).exists());
    const ids = new Map<string, string[]>();
    for (const topic of data) {
      assert(topic.description && topic.title && topic.passages.length > 1, topic.route);
      assert(!ids.has(topic.route), "Duplicate topic " + topic.route);
      ids.set(topic.route, topic.passages.slice(1).map((part: { id: string }) => part.id));
    }
    assert.deepEqual([...ids.keys()].sort(), topics.map(route => prefix + route).sort(), "Search must cover the manual");
    const courses: string[][] = [];
    const articles: string[] = [];
    new HTMLRewriter()
      .on(".paths section", { element() { courses.push([]); } })
      .on(".paths li a", { element(el) { courses.at(-1)!.push(el.getAttribute("href")!); } })
      .on(".chapters li a", { element(el) { articles.push(el.getAttribute("href")!); } })
      .transform(await page(prefix + "/"));
    assert.equal(courses.length, 2, "Expected both courses on the home page");
    assert.deepEqual([...courses.flat(), ...articles].sort(), [...ids.keys()].sort(),
      "Each page belongs either to one course or to the documentation");
    for (const topic of data) {
      if (topic.course) continue;
      assert(articles.includes(topic.route), "Missing standalone topic " + topic.route);
      const sample = fr ? /\b(Mon site|Ma collection|Mon (autre )?entrée)\b/u : /\b(My site|My collection|My (other )?entry)\b/;
      assert(!topic.passages.some((p: { text: string }) => sample.test(p.text)),
        "A reference topic should stand on its own without the course project " + topic.route);
    }
    for (const course of courses) {
      assert(course.length > 1, "Missing lessons on the home page");
      for (const [i, url] of course.entries()) {
        assert(ids.has(url), "Lesson missing from search " + url);
        const steps = new Map<string, string>();
        new HTMLRewriter().on(".steps a[rel]", { element(el) {
          steps.set(el.getAttribute("rel")!, el.getAttribute("href")!);
        } }).transform(await page(url));
        assert.equal(steps.get("prev"), course[i - 1], "Previous lesson from " + url);
        assert.equal(steps.get("next"), course[i + 1], "Next lesson from " + url);
      }
    }
    for (const route of [...topics, "/features/", "/cookbook/", "/themes/", "/plugins/", "/reference/"]) {
      const current = prefix + route;
      const anchors: string[] = [];
      const targets: string[] = [];
      const other = await page((fr ? "" : "/fr") + route);
      if (!courses.some(course => course.includes(current))) {
        assert(!(await page(current)).includes('class="steps"'), "Only lessons have a next step " + current);
      }
      new HTMLRewriter().on(".outline a", { element(el) {
        anchors.push(el.getAttribute("href")!.slice(1));
        targets.push(el.getAttribute("data-other")!);
      } }).transform(await page(current));
      if (ids.has(current)) assert.deepEqual(anchors, ids.get(current), "Missing section in search or outline " + current);
      for (const [i, id] of targets.entries()) {
        assert(id && other.includes(`href="#${id}" data-other="${anchors[i]}"`),
          `Missing two-way translation for ${current}#${anchors[i]}`);
      }
    }
    const starter = "/concept/start/";
    const firstSite = "/developers/first-site/";
    assert.equal(courses[0]![0], prefix + starter, "The app course starts with the cartridge");
    assert.deepEqual(courses[1]!.slice(0, 2), [prefix + firstSite, prefix + "/concept/the-webette-model/"],
      "Create the site before inspecting its generated files");
    const terms = fr ? ["Ma collection", "01 Mon entrée", "01 Texte.md"] : ["My collection", "01 My entry", "01 Text.md"];
    const glossary = prefix + "/reference/glossary/";
    for (const route of [starter, firstSite]) {
      const first = await page(prefix + route);
      const folders: string[] = [];
      const links: string[] = [];
      let examples = "";
      new HTMLRewriter()
        .on(".structure dt", { text(chunk) { if (chunk.text) folders.push(chunk.text); } })
        .on(".prose > p > strong > code, .prose > pre > code", { text(chunk) { examples += chunk.text; } })
        .on(".prose a", { element(el) { links.push(el.getAttribute("href")!); } })
        .on(".prose code.language-hbs", { element() {
          assert(links.includes(prefix + "/reference/handlebars/"), "Introduce Handlebars before using it");
        } }).transform(first);
      assert.deepEqual(folders, terms, "Use the same folder names in both courses");
      for (const term of ["collection", fr ? "entree" : "entry", fr ? "bloc" : "block"]) {
        assert(links.includes(glossary + "#" + term), `Missing ${term} definition in ${route}`);
      }
      if (route === firstSite) {
        const welcome = fr ? "index/01 Accueil.md" : "index/01 Welcome.md";
        const generation = "packages/engine/src/cli.ts build";
        assert(examples.includes(welcome) && examples.indexOf(welcome) < examples.indexOf(generation),
          "Show the welcome file and build command in order, outside any collapsed file tree");
      } else {
        const structure = fr ? "comment-webette-lit-vos-dossiers" : "how-webette-reads-your-folders";
        assert(ids.get(prefix + route)?.includes(structure), "Index the cartridge folder diagram");
      }
    }
    const context = await page(prefix + "/reference/template-context/");
    assert(context.includes(`href="${glossary}#partial"`), "Explain the partial behind layoutName");
    for (const [url, kind, label, file] of [
      ["/concept/everything-is-a-folder/", "note", fr ? "À noter" : "Note", fr ? "01 Texte.txt" : "01 Text.txt"],
      ["/cookbook/write-a-first-post/", "check", fr ? "À vérifier" : "What to check", "description.webt.txt"],
      ["/concept/build-and-test/", "warning", fr ? "Attention" : "Warning", "draft.webt.txt"],
    ] as const) {
      let note = "";
      new HTMLRewriter().on(`[role="note"][data-kind="${kind}"]`, {
        text(chunk) { note += chunk.text; },
      }).transform(await page(prefix + url));
      assert(note.includes(label) && note.includes(file), "Missing note about " + file);
    }
    assert(!JSON.stringify(data).match(/\[!(NOTE|WARNING|CHECK|TIP)\]/), "Raw note marker in search");

    const search = makeSearch(data);
    const syntax = "/reference/handlebars/#";
    const shortcuts: string[] = [];
    new HTMLRewriter().on(".shortcuts a", { element(el) {
      shortcuts.push(el.getAttribute("href")!);
    } }).transform(await page(prefix + "/reference/"));
    for (const target of [
      syntax + (fr ? "champs-d-une-entree" : "entry-fields"),
      syntax + (fr ? "parcourir-une-liste" : "loop-over-a-list"),
      "/features/augmented-markdown/", "/reference/template-context/", "/reference/template-helpers/",
      "/reference/write-a-plugin/#" + (fr ? "ordre-des-hooks" : "hook-order"),
    ]) {
      assert(shortcuts.includes(prefix + target), "Missing reference shortcut to " + target);
    }
    for (const [query, expected] of [
      [fr ? "lexique" : "glossary", "/reference/glossary/"],
      ["partial", "/reference/glossary/#partial"],
      ["Handlebars", "/reference/handlebars/"],
      ["{{ }}", syntax + (fr ? "lire-une-valeur" : "read-a-value")],
      ["{{# }}", syntax + (fr ? "parcourir-une-liste" : "loop-over-a-list")],
      ["{{/ }}", syntax + (fr ? "parcourir-une-liste" : "loop-over-a-list")],
      ["( )", syntax + (fr ? "passer-le-resultat-a-un-autre-helper" : "pass-a-result-to-another-helper")],
      ["{{# ()}}", syntax + (fr ? "passer-le-resultat-a-un-autre-helper" : "pass-a-result-to-another-helper")],
      ["{{> }}", syntax + (fr ? "inserer-un-partial" : "insert-a-partial")],
      ["{{> ()}}", syntax + (fr ? "choisir-le-partial-selon-la-page" : "select-the-partial-for-the-page")],
      ["{{{ }}}", syntax + (fr ? "inserer-du-html" : "insert-html")],
      ["each", syntax + (fr ? "parcourir-une-liste" : "loop-over-a-list")],
      ["{{#if}}", syntax + (fr ? "choisir-entre-deux-cas" : "choose-between-two-cases")],
      ["{{#unless}}", syntax + (fr ? "choisir-entre-deux-cas" : "choose-between-two-cases")],
      ["@index", syntax + (fr ? "lire-une-valeur" : "read-a-value")],
      ["../", syntax + (fr ? "lire-une-valeur" : "read-a-value")],
      ["{{site.title}}", syntax + (fr ? "site-et-collection" : "site-and-collection")],
      ["{{#each entries}}", syntax + (fr ? "parcourir-une-liste" : "loop-over-a-list")],
      [fr ? "boucles" : "loops", syntax + (fr ? "parcourir-une-liste" : "loop-over-a-list")],
      [fr ? "comment faire une boucle" : "how do I loop over entries", syntax + (fr ? "parcourir-une-liste" : "loop-over-a-list")],
      [fr ? "boucle sur les collections" : "loop over collections", syntax + (fr ? "collections-et-entrees" : "collections-and-entries")],
      ["{{#each blocks}}", syntax + (fr ? "blocs-de-texte-et-images" : "text-and-image-blocks")],
      [fr ? "titre d'une entrée" : "entry title", syntax + (fr ? "champs-d-une-entree" : "entry-fields")],
      ["conditions", syntax + (fr ? "choisir-entre-deux-cas" : "choose-between-two-cases")],
      ["partials", syntax + (fr ? "inserer-un-partial" : "insert-a-partial")],
      ["entry.description", syntax + (fr ? "champs-d-une-entree" : "entry-fields")],
      ["entry.isDraft", syntax + (fr ? "champs-d-une-entree" : "entry-fields")],
      ["entry.tags", syntax + "tags"],
      ["collection", "/reference/glossary/#collection"],
      [fr ? "entrée" : "entry", "/reference/glossary/#" + (fr ? "entree" : "entry")],
      [fr ? "bloc" : "block", "/reference/glossary/#" + (fr ? "bloc" : "block")],
      ["index", "/features/navigation-and-indexes/"],
      [".txt", "/features/augmented-markdown/#" + (fr ? "rendu-dans-webette" : "rendering-in-webette")],
      [fr ? "ajouter une entrée" : "add an entry", "/cookbook/write-a-first-post/"],
      [fr ? "ajouter un article" : "add an article", "/cookbook/write-a-first-post/"],
      [fr ? "configurer une cartouche" : "configure a cartridge", "/reference/cartridge-format/"],
      [fr ? "dossier vide" : "empty folder", "/developers/first-site/"],
      [fr ? "développer avec webette" : "develop with webette", "/developers/first-site/"],
      [fr ? "par où commencer" : "where to start", "/concept/start/"],
      [fr ? "créer une page" : "create a page", "/concept/everything-is-a-folder/#"],
      [fr ? "comment modifier le menu" : "change the menu", "/cookbook/make-a-reading-list/"],
      [fr ? "tester mon site" : "test my site", "/concept/build-and-test/"],
      ["_public", "/concept/build-and-test/"],
      [fr ? "préparer une copie" : "prepare a copy", "/cookbook/publishing/"],
      [fr ? "barrer un mot" : "strikethrough", "/features/augmented-markdown/#" + (fr ? "ecrire-du-texte" : "write-text")],
      ["*", "/features/augmented-markdown/#" + (fr ? "ecrire-du-texte" : "write-text")],
      ["**", "/features/augmented-markdown/#" + (fr ? "ecrire-du-texte" : "write-text")],
      ["***", "/features/augmented-markdown/#" + (fr ? "ecrire-du-texte" : "write-text")],
      ["~~", "/features/augmented-markdown/#" + (fr ? "ecrire-du-texte" : "write-text")],
      ["##", "/features/augmented-markdown/#" + (fr ? "titres-et-paragraphes" : "headings-and-paragraphs")],
      ["```", "/features/augmented-markdown/#" + (fr ? "titres-et-paragraphes" : "headings-and-paragraphs")],
      ["- [x]", "/features/augmented-markdown/#" + (fr ? "listes-et-cases-a-cocher" : "lists-and-checkboxes")],
      ["[^1]", "/features/augmented-markdown/#" + (fr ? "notes-de-bas-de-page" : "footnotes")],
      [fr ? "tableau" : "table", "/features/augmented-markdown/#" + (fr ? "tableaux" : "tables")],
      [fr ? "liste de tâches" : "task list", "/features/augmented-markdown/#" + (fr ? "listes-et-cases-a-cocher" : "lists-and-checkboxes")],
      [fr ? "lien vers une entrée" : "link to an entry", "/features/augmented-markdown/#" + (fr ? "lier-deux-pages" : "link-two-pages")],
      [fr ? "liens internes" : "internal links", "/features/augmented-markdown/#" + (fr ? "lier-deux-pages" : "link-two-pages")],
      [fr ? "lien cassé" : "broken link", "/features/augmented-markdown/#" + (fr ? "lien-introuvable" : "broken-link")],
      [fr ? "mise en forme" : "formatting", "/features/augmented-markdown/#" + (fr ? "ecrire-du-texte" : "write-text")],
      [fr ? "retour à la ligne" : "line break", "/features/augmented-markdown/#" + (fr ? "titres-et-paragraphes" : "headings-and-paragraphs")],
      [fr ? "image en double" : "image appears twice", "/features/images/#" + (fr ? "si-l-image-apparait-deux-fois" : "if-the-photo-appears-twice")],
      [fr ? "masquer une page" : "hide a page", "/features/draft-ignore-and-unlisted/#"],
      [fr ? "masquer un article" : "hide a post", "/features/draft-ignore-and-unlisted/#" + (fr ? "choisir-un-fichier" : "choose-a-file")],
      [fr ? "ajouter un tag" : "add a tag", "/features/tags-and-dates/#"],
      [fr ? "changer la date de création" : "change creation date", "/features/tags-and-dates/#" + (fr ? "fixer-une-date" : "set-a-date")],
      ["![]()", "/features/augmented-markdown/#images"],
      ["pluginConfig", "/plugins/plugin-settings/"],
      [fr ? "configurer un plugin" : "configure a plugin", "/plugins/plugin-settings/"],
      [fr ? "désactiver un plugin" : "disable a plugin", "/features/plugins/#"],
      [fr ? "recherche et filtres" : "search and filters", "/reference/site-settings/#"],
      [fr ? "Générer les pages d’index" : "Generate index pages", "/reference/site-settings/#" + (fr ? "generation" : "build")],
      ["templates.layout", "/reference/site-settings/#" + (fr ? "mise-en-page" : "page-layout")],
      ["webette.json", "/reference/model-and-history/#" + (fr ? "le-modele-public" : "the-public-model")],
      ["data-webette-text", "/reference/model-and-history/#" + (fr ? "choisir-les-passages-de-texte" : "choose-text-passages")],
      ["ctx.publicModel", "/reference/write-a-plugin/#ongeneratepages"],
      ["ctx.renderPage", "/reference/write-a-plugin/#ongeneratepages"],
      ["ctx.sitemap", "/reference/write-a-plugin/#onbuilt"],
      ["ctx.pluginConfig", "/reference/write-a-plugin/#" + (fr ? "contexte-des-autres-hooks" : "context-for-other-hooks")],
      ["content.meta.duration", "/reference/media-settings/#audio"],
      ["site.social.image", "/reference/site-configuration/#"],
      ["favicon", "/reference/site-configuration/#"],
      [fr ? "arborescence" : "folder structure", "/concept/the-webette-model/"],
      ["image", "/features/images/"],
      [fr ? "creer un plugin" : "write a plugin", "/developers/plugin/"],
      [fr ? "installer un plugin" : "install a plugin", "/features/plugins/#"],
      [fr ? "créer une cartouche" : "create a cartridge", "/developers/cartridge/"],
      ["installation", "/features/console/"],
      ["port", "/features/troubleshooting/#"],
      [fr ? "Le port 8345 est occupé" : "Port 8345 is in use", "/features/troubleshooting/#" + (fr ? "le-port-est-occupe" : "the-port-is-busy")],
      ["draft.webt", "/features/draft-ignore-and-unlisted/"],
      ["transformEntry", "/reference/write-a-plugin/#transformentry"],
      ["onGeneratePages", "/reference/write-a-plugin/#ongeneratepages"],
    ] as const) {
      const hit = search(query)[0];
      assert(hit, "No results for " + query);
      const target = hit.page.route + (hit.passage.id ? "#" + hit.passage.id : "");
      assert(target.startsWith(prefix + expected), `${query} led to ${target}`);
    }
    for (const [query, snippet] of [
      [fr ? "titre d’une entrée" : "entry title", "{{displayName entry}}"],
      [fr ? "titre d’une entrée dans une boucle" : "entry title in a loop", "{{displayName this}}"],
      [fr ? "titre d’une entrée dans #each entries" : "entry title in #each entries", "{{displayName this}}"],
      [fr ? "adresse entrée dans {{#each entries}}" : "entry URL in {{#each entries}}", "{{route}}"],
      [fr ? "résumé dans la boucle" : "summary in a loop", "{{description}}"],
      [fr ? "adresse d’une entrée" : "entry URL", "{{entry.route}}"],
      [fr ? "titre de la collection courante" : "current collection title", "{{displayName collection}}"],
      [fr ? "titre de la collection dans {{#each collections}}" : "collection title in #each collections", "{{displayName this}}"],
      [fr ? "titre de la collection parente" : "parent collection title", "{{displayName ../collection}}"],
      [fr ? "adresse de la collection" : "collection URL", "{{collection.route}}"],
      [fr ? "adresse de la collection dans la boucle" : "collection URL in a loop", "{{route}}"],
      [fr ? "résumé de la collection" : "collection description", "{{collection.description}}"],
      [fr ? "titre du site" : "site title", "{{site.title}}"],
      [fr ? "boucles" : "loops", "{{#each entries}}"],
      [fr ? "pour chaque entrée" : "for each", "{{#each entries}}"],
      ["{{#each collection.entries}}", "{{#each collection.entries as |entry|}}"],
      ["{{#menu}}", "{{#menu}}"],
      ["{{entry.displayName}}", "{{entry.displayName}}"],
      ["{{entry.name}}", "{{entry.name}}"],
      ["entry.description", "{{entry.description}}"],
      ["entry.tags", "{{#each entry.tags}}"],
      ["isdraft", "{{#if entry.isDraft}}"],
      ["formatDate", "{{formatDate entry.createdAt}}"],
      ["tagRoute", "{{tagRoute this}}"],
      ["@index", "{{@index}}"],
    ] as const) {
      const hit = search(query)[0];
      assert.equal(hit?.snippet, snippet, "Show the template expression for " + query);
      assert(hit?.passage.text.includes(snippet), "Search results must quote the linked section");
    }
    for (const [file, bytes] of Object.entries(await lessonDownloads(locale))) {
      const published = await Bun.file(join(output, "assets/downloads", file)).bytes();
      assert(Buffer.from(bytes).equals(published), `Stale ${file}. Run bun run package:manual`);
    }
  }
}

async function checkWebsite(temp: string, folder: string, host: string) {
  const root = join(temp, host);
  await mkdir(root, { recursive: true });
  await copySite(resolve(import.meta.dir, "../websites", folder), root);
  const output = await buildClean(root, { archive: true });
  const { pages, links, routes, outgoing, files: paths } = await checkPages(output, host);
  const shared = await Bun.file(join(output, "webette.json")).json();
  const listed = [...shared.rootEntries, ...shared.collections.flatMap((c: { entries: unknown[] }) => c.entries)];
  assert(listed.length > 0 && listed.every(page => routes.includes(page.route) && page.passages?.length),
    "Check the public entries and theme selection for " + host);
  console.log(`${host}: ${pages} pages, ${links} references`);
  await checkLanguages(output, host, routes);
  if (host === "hub.webette.org") await checkHub(output);
  if (host === "doc.webette.org") await checkManual(output, routes);
  const files = await folderContents(output);
  for (const [file, bytes] of Object.entries(files)) {
    assert(publicPath(file) && !file.endsWith(".log"), "Private build file in " + host + "/" + file);
    if (file.endsWith(".html") || file.endsWith(".xml") || file.endsWith(".json")) {
      assert(!Buffer.from(bytes).includes(root), "Local path in " + host + "/" + file);
    }
  }
  return { archive: packFiles(files), outgoing, paths };
}

// Check destinations against the new builds, even before the sites go live.
export function checkProjectLink(sites: Map<string, { paths: Set<string> }>, from: string, target: URL, fr: boolean) {
  const message = from + " → " + target.href;
  assert(!/^https?:\/\/tangled\.org\/artwo\.xyz\/webette\/(tree|blob|raw)\/dev\b/.test(target.href),
    "Link to the development branch: " + message);
  if (!/(^|\.)webette\.org$/.test(target.hostname)) return;
  const site = sites.get(target.host);
  assert(site && target.protocol === "https:", "Unexpected website: " + message);
  let path = decodeURIComponent(target.pathname.slice(1));
  if (target.pathname.endsWith("/")) path += "index.html";
  assert(site.paths.has(path), "Missing destination: " + message);
  const demo = target.host === "hub.webette.org" && demos.some(id => target.pathname === `/assets/${id}/`);
  if (path.endsWith(".html") && !demo) {
    assert.equal(path.startsWith("fr/"), fr, "Wrong language: " + message);
  }
}

async function checkProjectLinks(sites: Map<string, Awaited<ReturnType<typeof checkWebsite>>>) {
  for (const [host, { outgoing }] of sites) {
    for (const { from, target } of outgoing) {
      checkProjectLink(sites, host + "/" + from, target, from.startsWith("fr/"));
    }
    for (const home of ["index.html", "fr/index.html"]) {
      for (const other of sites.keys()) {
        if (other !== host) assert(outgoing.some(link => link.from === home && link.target.host === other),
          `${host}/${home} should link to ${other}`);
      }
    }
  }

  // The Playground and READMEs link to the public manual and downloads too.
  const root = resolve(import.meta.dir, "..");
  const lessons = new Bun.Glob("packages/app/{tutorial,tutorial-fr}/01 Playground/**/*.md");
  for (const file of ["README.md", "README.fr.md", ...lessons.scanSync({ cwd: root })]) {
    const text = await Bun.file(join(root, file)).text();
    for (const [, href] of text.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) {
      checkProjectLink(sites, file, new URL(href!), file.includes("tutorial-fr") || file === "README.fr.md");
    }
  }
}

if (import.meta.main) {
  const temp = await mkdtemp(join(tmpdir(), "webette-sites-"));
  try {
    await downloads(temp);
    const sites = new Map<string, Awaited<ReturnType<typeof checkWebsite>>>();
    for (const [folder, host] of [
      ["webette.org", "webette.org"],
      ["documentation", "doc.webette.org"],
      ["hub.webette.org", "hub.webette.org"],
    ] as const) {
      sites.set(host, await checkWebsite(temp, folder, host));
    }
    await checkProjectLinks(sites);
    if (process.argv.includes("--package")) {
      const dir = resolve(import.meta.dir, "../dist/sites");
      await mkdir(dir, { recursive: true });
      for (const [host, { archive }] of sites) {
        const name = join(dir, host + ".zip");
        await Bun.write(name, archive);
        console.log("Wrote " + name);
      }
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
