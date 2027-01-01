/** Build Mica with the same folders, templates and local plugins as the sample. */
import { expect, test } from "bun:test";
import { cpSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { loadSharp } from "../packages/engine/src/core/block-types/image/sharp-loader";
import { testSite } from "../packages/engine/src/core/test-site";

const mica = join(import.meta.dir, "../starters/portfolio");

function portfolio(files: Record<string, string | Uint8Array>) {
  const site = testSite(files);
  for (const name of ["webette.config.ts", "_templates", "_plugins", "_guide"]) {
    cpSync(join(mica, name), join(site.root, name), { recursive: true });
  }
  return site;
}

async function png(...rgba: number[]) {
  const sharp = await loadSharp();
  if (!sharp) throw new Error("Run the image tests with sharp installed");
  return sharp(Buffer.from(rgba), { raw: { width: rgba.length / 4, height: 1, channels: 4 } }).png().toBuffer();
}

test("a rename, a replacement and a transparent first picture update the preview colour", async () => {
  const folder = "Projets/01 Ondes/";
  using site = portfolio({
    [folder + "01 Red.png"]: await png(235, 120, 80, 255, 0, 0, 255, 0),
    [folder + "02 Blue.png"]: await png(0, 32, 255, 255),
    [folder + "tag.webt"]: "Affiche\nCulture",
    [folder + "created.webt"]: "2025-07-10",
    "Projets/02 Lisière/Photo.png": await png(255, 0, 0, 255, 0, 0, 255, 255),
  });
  await using preview = await site.preview();
  const home = () => preview.read("index.html");
  await preview.render();
  expect(home()).toContain("--image: #eb7850");
  expect(home()).toContain('data-tag="Culture"');
  expect(home()).toContain('data-model="/webette.json"');
  expect(home()).not.toContain("data-category=");
  const project = () => JSON.parse(preview.read("webette.json")).collections[0].entries[0];
  expect(project().tags).toEqual(["Affiche", "Culture"]);
  expect(project().blocks.map((block: { name: string }) => block.name)).toEqual(["Red", "Blue"]);
  expect(home()).toContain('<time datetime="2025-07-10');
  expect(home()).toContain("10 juillet 2025</time>");
  expect(home()).toContain('href="/projets/lisiere/"');
  const second = preview.read("projets/lisiere/index.html");
  expect(second).toContain("--image: #800080");
  expect(second).not.toContain("<time");

  renameSync(join(site.root, folder, "02 Blue.png"), join(site.root, folder, "00 Blue.png"));
  await preview.render();
  expect(home()).toContain("--image: #0020ff");
  expect(home()).toMatch(/alt="Blue".*alt="Red"/s);
  expect(project().blocks[0].name).toBe("Blue");
  site.write(folder + "00 Blue.png", await png(0, 255, 0, 255));
  await preview.render();
  expect(preview.read("projets/ondes/index.html")).toContain("--image: #00ff00");
  site.write(folder + "00 Blue.png", await png(0, 255, 0, 0));
  rmSync(join(site.root, folder, "created.webt"));
  site.write(folder + "updated.webt", "2025-08-03");
  await preview.render();
  expect(home()).not.toContain("--image:");
  expect(home()).not.toContain("<time");
}, 15000);

test("the project index skips ignored pictures and finds grouped media", async () => {
  const picture = await png(36, 90, 234, 255);
  using site = portfolio({
    "Projets/Prints/01 Omit.png": await png(255, 0, 0, 255),
    "Projets/Prints/ignore.webt": "01 Omit.png",
    "Projets/Prints/02 Folder/01 Print.png": picture,
    "Projets/Prints/03 Notes.md": "A blue print.",
    "Projets/Film/01 Itinéraire.mp4": "film",
  });
  await site.build();
  const index = site.read("projets/index.html");
  expect(index).not.toContain("omit@");
  expect(index).toContain("/folder/print@");
  expect(index).toContain("/film/itineraire.mp4");
  expect(site.read("projets/prints/index.html")).toContain("--image: #245aea");
  const model = JSON.parse(site.read("webette.json"));
  const prints = model.collections[0].entries.find((entry: { slug: string }) => entry.slug === "prints");
  expect(prints.blocks).toMatchObject([{ type: "folder", name: "Folder", subBlocks: [{ type: "image", name: "Print" }] }]);
  expect(prints.passages).toEqual([{ heading: "", id: "", text: "A blue print." }]);
  expect(JSON.stringify(model)).not.toContain("Omit");
});

test("a film and its cover take one place, a film without a cover still opens", async () => {
  using site = portfolio({
    "Projets/Écho/01 Nuit.mp4": "film",
    "Projets/Écho/01 Nuit.png": await png(110, 30, 190, 255),
    "Projets/Écho/02 Jour.mp4": "film",
    "Projets/Écho/03 Matin.png": await png(12, 45, 99, 255),
    "01 Contact/Adresse.md": "[Contact](mailto:bonjour@mica.example)",
  });
  await site.build();
  const destination = site.output;
  const home = readFileSync(join(destination, "index.html"), "utf8");
  expect(home).toContain("--image: #6e1ebe");
  expect(home.match(/class="work\b/g)).toHaveLength(3);
  const cover = home.match(/class="work film"[^>]+nuit\.mp4[^>]*><img src="\/([^"]+\.png)"/)?.[1];
  expect(cover).toBeDefined();
  expect(await Bun.file(join(destination, cover!)).exists()).toBeTrue();
  const [film] = JSON.parse(site.read("webette.json")).collections[0].entries;
  expect(film.blocks).toMatchObject([
    { type: "video", name: "Nuit", poster: "/" + cover },
    { type: "video", name: "Jour" },
    { type: "image", name: "Matin" },
  ]);
  expect(film.blocks[1]).not.toHaveProperty("poster");
  expect(home).toMatch(/<video [^>]+jour\.mp4/);
  expect(home).toContain('href="/contact/"');
  expect(readFileSync(join(destination, "contact/index.html"), "utf8")).toContain("mailto:bonjour@mica.example");
  const publicFiles = readdirSync(destination);
  for (const name of ["_guide", "_plugins", "_model", "_templates", "webette.config.ts"]) {
    expect(publicFiles).not.toContain(name);
  }
});

test("a Vimeo link needs a matching local cover and an exact public video URL", async () => {
  const cover = await png(145, 52, 16, 255);
  using site = portfolio({
    "Projets/Clip/01 Film.vimeo.txt": "https://vimeo.com/123456\n",
    "Projets/Clip/01 Film.png": cover,
    "Projets/Clip/02 Still.vimeo.txt": "https://vimeo.com.example/123456",
    "Projets/Clip/02 Still.png": cover,
    "Projets/Clip/03 Other.vimeo.txt": "https://vimeo.com/123457",
  });
  await site.build();
  const home = site.read("index.html");
  expect(home).toContain("--image: #913410");
  expect(home.match(/class="work\b/g)).toHaveLength(2);
  expect(home.match(/data-vimeo="\d+"/g)).toEqual(['data-vimeo="123456"']);
  expect(home).not.toContain("player.vimeo.com");
});

test("an animation has a real still in the page before any script runs", async () => {
  const examples = join(mica, "Projets/05 Galop");
  const file = readdirSync(examples).find(name => name.endsWith(".gif"))!;
  using site = portfolio({ "Projets/Galop/Cheval.gif": readFileSync(join(examples, file)) });
  await site.build();
  const home = site.read("index.html");
  const still = home.match(/<img src="\/([^"]+)" data-motion="[^"]+\.gif"/)?.[1];
  expect(still).toBeDefined();
  const sharp = await loadSharp();
  const meta = await sharp!(join(site.output, still!)).metadata();
  expect(meta.pages ?? 1).toBe(1);
});

test("the signature follows the files, keeping the home link and tab title named", async () => {
  using site = portfolio({
    "Projets/Print/Poster.png": await png(33, 85, 23, 255),
    "01 Contact/Address.md": "Rennes",
    "webette.settings.json": JSON.stringify({ site: { title: "Lune & Orme" } }),
    "_logo/symbole.svg": '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><circle cx="10" cy="10" r="8"/></svg>',
  });
  await using preview = await site.preview();
  const home = () => preview.read("index.html");
  await preview.render();
  expect(home()).toContain('class="symbol" src="/assets/logo/symbole.png"');
  expect(home()).toContain('rel="icon" href="/assets/logo/symbole.png"');
  expect(home()).toContain('aria-label="Lune &#x26; Orme, accueil"');

  const mark = await png(4, 17, 214, 255);
  site.write("_logo/icone.png", "broken");
  site.write("_logo/Symbole.PNG", mark);
  await preview.render();
  const sharp = (await loadSharp())!;
  expect(home()).toContain('rel="icon" href="/assets/logo/symbole.png"');
  expect(await sharp(join(preview.output, "assets/logo/symbole.png")).raw().toBuffer())
    .toEqual(Buffer.from([4, 17, 214, 255]));

  site.write("_logo/logo.svg", '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="80"><rect width="640" height="80"/></svg>');
  await preview.render();
  for (const page of ["index.html", "contact/index.html", "projets/print/index.html", "404.html"]) {
    const html = preview.read(page);
    expect(html).toMatch(/class="brand"[^>]+aria-label="Lune &#x26; Orme, accueil">\s*<img class="logo" src="\/assets\/logo\/logo.png" alt="Lune &#x26; Orme">\s*<\/a>/);
    expect(html).not.toContain('rel="icon"');
  }
  const meta = await sharp(join(preview.output, "assets/logo/logo.png")).metadata();
  expect(meta.width! / meta.height!).toBe(8);
  expect(preview.exists("assets/logo/symbole.png")).toBeFalse();
  expect(home()).toContain("<title>Lune &#x26; Orme</title>");

  site.write("_logo/icone.png", mark);
  await preview.render();
  expect(home()).toContain('rel="icon" href="/assets/logo/icone.png"');
  rmSync(join(site.root, "_logo"), { recursive: true });
  await preview.render();
  expect(home()).toMatch(/class="brand"[^>]+>\s*Lune &#x26; Orme\s*<\/a>/);
  expect(home()).not.toContain('rel="icon"');
  expect(preview.exists("assets/logo/logo.png")).toBeFalse();
}, 15000);

test("a broken logo or a link outside the site leaves a usable text signature", async () => {
  using outside = testSite({ "logo.png": await png(18, 19, 20, 255) });
  using site = portfolio({
    "01 Contact/Address.md": "Rennes",
    "_logo/logo.png": "broken",
    "_logo/draft.svg": "private",
    "_logo/symbole.png": await png(30, 20, 100, 255),
  });
  await site.build();
  expect(site.read("index.html")).toMatch(/class="brand"[^>]+>\s*Mica\s*<\/a>/);
  expect(site.exists("assets/logo/logo.png")).toBeFalse();
  rmSync(join(site.root, "_logo"), { recursive: true });
  symlinkSync(outside.root, join(site.root, "_logo"), "junction");
  await site.build();
  const destination = site.output;
  const home = readFileSync(join(destination, "index.html"), "utf8");
  expect(home).not.toContain("assets/logo/");
  expect(readdirSync(destination)).not.toContain("_logo");
});
