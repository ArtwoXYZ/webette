/** Keep the editable cartridge separate from the site for visitors. */
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { packFiles } from "../packages/app/src/shared/cartridge";
import { checkPages } from "./check-sites";
import { buildClean, copySite } from "./site-build";
import { folderContents } from "./package-hub";

const id = process.argv[2];
assert(id === "portfolio" || id === "game", "Choose portfolio or game");
const name = id === "portfolio" ? "mica" : "la-ligne-de-nuit";
const temp = await mkdtemp(join(tmpdir(), "webette-" + id + "-"));
try {
  const project = join(temp, id);
  await mkdir(project);
  await copySite(resolve(import.meta.dir, "../starters", id), project);
  const files = await folderContents(project);
  const output = await buildClean(project, { archive: true });
  const { routes, links } = await checkPages(output);
  const site = await folderContents(output);
  assert.equal(Object.hasOwn(site, "webette.json"), id === "portfolio", "Check public sharing for " + id);
  for (const name of Object.keys(site)) {
    if (name === "webette.json") continue;
    assert(!name.startsWith("_") && !name.startsWith("webette."), "Private file in the public copy: " + name);
  }
  const dist = resolve(import.meta.dir, "../dist", id);
  await mkdir(dist, { recursive: true });
  await Bun.write(join(dist, name + "-projet.zip"), packFiles(files));
  await Bun.write(join(dist, name + "-site.zip"), packFiles(site));
  console.log(`${name}: ${routes.length} page(s), ${links} references. Both archives are in ${dist}.`);
} finally {
  await rm(temp, { recursive: true, force: true });
}
