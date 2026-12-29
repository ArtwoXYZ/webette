/** Package Mica as an editable folder and a separate site for visitors. */
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { packFiles } from "../packages/app/src/shared/cartridge";
import { buildClean, checkPages, copySite } from "./check-sites";
import { folderContents } from "./package-hub";

const temp = await mkdtemp(join(tmpdir(), "webette-mica-"));
try {
  const project = join(temp, "Mica");
  await mkdir(project);
  await copySite(resolve(import.meta.dir, "../starters/mica"), project);
  const files = await folderContents(project, "Mica/");
  const output = await buildClean(project, { destination: join(temp, "public") });
  const { routes, links } = await checkPages(output);
  const site = await folderContents(output);
  for (const name of Object.keys(site)) {
    assert(!name.startsWith("_") && !name.startsWith("webette."), "Private file in the public copy: " + name);
  }
  const dist = resolve(import.meta.dir, "../dist/portfolio");
  await mkdir(dist, { recursive: true });
  await Bun.write(join(dist, "mica-projet.zip"), packFiles(files));
  await Bun.write(join(dist, "mica-site.zip"), packFiles(site));
  console.log(`Mica: ${routes.length} pages, ${links} references. Both archives are in ${dist}.`);
} finally {
  await rm(temp, { recursive: true, force: true });
}
