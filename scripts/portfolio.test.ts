/** Build Mica with the same folders, templates and local plugins as the sample. */
import { expect, test } from "bun:test";
import { cpSync, readFileSync, readdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { buildPublic, createPreviewBuilder } from "../packages/engine/src/core/build";
import { loadSharp } from "../packages/engine/src/core/block-types/image/sharp-loader";
import { testLogger, testSite } from "../packages/engine/src/core/test-site";

const mica = join(import.meta.dir, "../starters/mica");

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
  const preview = createPreviewBuilder(site.root, { verbose: false }, testLogger);
  const home = () => site.read("index.html");
  await preview.render();
  expect(home()).toContain("--image: #eb7850");
  expect(home()).toContain('data-tag="Culture"');
  expect(home()).toContain('<time datetime="2025-07-10');
  expect(home()).toContain("10 juillet 2025</time>");
  expect(home()).toContain('href="/projets/lisiere/"');
  const second = site.read("projets/lisiere/index.html");
  expect(second).toContain("--image: #800080");
  expect(second).not.toContain("<time");

  renameSync(join(site.root, folder, "02 Blue.png"), join(site.root, folder, "00 Blue.png"));
  await preview.render();
  expect(home()).toContain("--image: #0020ff");
  expect(home()).toMatch(/alt="Blue".*alt="Red"/s);
  site.write(folder + "00 Blue.png", await png(0, 255, 0, 255));
  await preview.render();
  expect(site.read("projets/ondes/index.html")).toContain("--image: #00ff00");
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
});

test("a film and its cover take one place, a film without a cover still opens", async () => {
  using site = portfolio({
    "Projets/Écho/01 Nuit.mp4": "film",
    "Projets/Écho/01 Nuit.png": await png(110, 30, 190, 255),
    "Projets/Écho/02 Jour.mp4": "film",
    "Projets/Écho/03 Matin.png": await png(12, 45, 99, 255),
    "01 Contact/Adresse.md": "[Contact](mailto:bonjour@mica.example)",
  });
  using out = testSite();
  const destination = join(out.root, "site");
  await buildPublic(site.root, destination, testLogger);
  const home = readFileSync(join(destination, "index.html"), "utf8");
  expect(home).toContain("--image: #6e1ebe");
  expect(home.match(/class="work\b/g)).toHaveLength(3);
  const cover = home.match(/class="work film"[^>]+nuit\.mp4[^>]*><img src="\/([^"]+\.png)"/)?.[1];
  expect(cover).toBeDefined();
  expect(await Bun.file(join(destination, cover!)).exists()).toBeTrue();
  expect(home).toMatch(/<video [^>]+jour\.mp4/);
  expect(home).toContain('href="/contact/"');
  expect(readFileSync(join(destination, "contact/index.html"), "utf8")).toContain("mailto:bonjour@mica.example");
  const publicFiles = readdirSync(destination);
  for (const name of ["_guide", "_plugins", "_model", "_templates", "webette.config.ts"]) {
    expect(publicFiles).not.toContain(name);
  }
});

test("an animation has a real still in the page before any script runs", async () => {
  const examples = join(mica, "Projets/04 Escales");
  const file = readdirSync(examples).find(name => name.endsWith(".gif"))!;
  using site = portfolio({ "Projets/Vol/Avion.gif": readFileSync(join(examples, file)) });
  await site.build();
  const home = site.read("index.html");
  const still = home.match(/<img src="\/([^"]+)" data-motion="[^"]+\.gif"/)?.[1];
  expect(still).toBeDefined();
  const sharp = await loadSharp();
  const meta = await sharp!(join(site.output, still!)).metadata();
  expect(meta.pages ?? 1).toBe(1);
});
