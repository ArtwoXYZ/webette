/** Check the downloads and public sites. --package also keeps each site's ZIP. */
import assert from "node:assert/strict";
import { copyFile, mkdir, mkdtemp, readdir, rename, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cartridgeSlot, packFiles } from "../packages/app/src/shared/cartridge";
import { build, buildPublic, Logger } from "../packages/engine/src/index";
import { t } from "../packages/engine/src/logging/i18n";
import { assets, buildDownloads, folderContents, plugins, starters } from "./package-hub";

export async function buildClean(root: string, options: { now?: Date; destination?: string } = {}) {
  const temp = await mkdtemp(join(tmpdir(), "webette-log-"));
  try {
    const log = join(temp, "check.jsonl");
    const logger = new Logger({ locale: "en", scope: "site", logFilePath: log, minLevel: "warn" });
    if (options.destination) await buildPublic(root, options.destination, logger);
    else await build(root, { verbose: false, includeDrafts: false, now: options.now }, logger);
    if (await Bun.file(log).exists()) {
      assert.equal(await Bun.file(log).text(), "", `Build warnings in ${root}`);
    }
    return options.destination ?? join(root, "_public");
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

const publicPath = (file: string) => !file.split("/").some(part =>
  part === "_model" || part.startsWith(".") || part === "nginx.conf");

export async function copySite(from: string, to: string) {
  for (const item of await readdir(from, { withFileTypes: true })) {
    if (!publicPath(item.name) || item.name === "_public" || item.name.endsWith(".log")) continue;
    const dest = join(to, item.name);
    if (item.isDirectory()) {
      await mkdir(dest, { recursive: true });
      await copySite(join(from, item.name), dest);
    } else if (item.isFile()) await copyFile(join(from, item.name), dest);
    else throw new Error(`Unexpected link in ${from}/${item.name}`);
  }
}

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

async function downloads(temp: string) {
  const generated = join(temp, "generated");
  await buildDownloads(generated);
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
    const site = await slot.create(temp, id, label.data.token);
    if (!site.ok) throw new Error(`${id}: ${site.reason}`);
    const root = site.data;
    const out = await buildClean(root);
    const { pages, links } = await checkPages(out);
    console.log(`${id}: ${pages} pages, ${links} references`);
    if (id === "carnet") await checkJournal(root, out);
    if (id === "blog") {
      await Bun.write(join(root, "Posts/01 My first post/01 Hello.txt"), "My own first post.");
      await buildClean(root);
      assert((await Bun.file(join(out, "index.html")).text()).includes("My first post"));
      assert((await Bun.file(join(out, "posts/my-first-post/index.html")).text()).includes("My own first post."));
    }
    if (id === "game") {
      // Prove all scenes and endings are reachable by playing from the first page.
      const visited = new Set(["index.html"]);
      const endings = new Set<string>();
      for (const file of visited) {
        const html = await Bun.file(join(out, file)).text();
        for (const [, next] of html.matchAll(/href="\/(scenes\/[^/"]+\/)"/g)) visited.add(next + "index.html");
        for (const [ending] of html.matchAll(/End [1-3] of 3/g)) endings.add(ending);
      }
      for (const scene of new Bun.Glob("scenes/*/index.html").scanSync({ cwd: out })) {
        assert(visited.has(scene.replaceAll("\\", "/")), `Unreachable scene: ${scene}`);
      }
      assert.equal(endings.size, 3, "Unreachable ending");
    }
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
          assert(html.includes(`href="/assets/previews/${id}.png"`), path);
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
}

async function checkWebsite(temp: string, folder: string, host: string) {
  const root = join(temp, host);
  await mkdir(root, { recursive: true });
  await copySite(resolve(import.meta.dir, "../websites", folder), root);
  // Use the same public copy as the desktop console.
  const output = await buildClean(root, { destination: join(temp, host + "-public") });
  const { pages, links, routes, outgoing, files: paths } = await checkPages(output, host);
  console.log(`${host}: ${pages} pages, ${links} references`);
  await checkLanguages(output, host, routes);
  if (host === "hub.webette.org") await checkHub(output);
  const files = await folderContents(output);
  for (const [file, bytes] of Object.entries(files)) {
    assert(publicPath(file) && !file.endsWith(".log"), "Private build file in " + host + "/" + file);
    if (file.endsWith(".html") || file.endsWith(".xml")) {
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
  if (path.endsWith(".html")) {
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
