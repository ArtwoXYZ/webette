/** Package a reviewed site with the console's ZIP writer and insertion checks.
 * Reading the manifest never evaluates the author's config or plugins.
 */
import { constants } from "node:fs";
import { copyFile, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cartridgeSlot, packFiles, starterConfig, type StarterManifest } from "../packages/app/src/shared/cartridge";
import { checkCartridgeConfig } from "../packages/app/src/shared/cartridge-config";
import { checkDestination } from "../packages/engine/src/core/build/public";
import { pluginHeader } from "../packages/engine/src/plugins/loader";
import { folderContents } from "./package-hub";

export async function packCartridge(source: string, destination: string) {
  const root = resolve(source);
  const manifest: StarterManifest = await Bun.file(join(root, "_starter/manifest.json")).json();
  if (!manifest?.title || !manifest.lang ||
      !(manifest.format === 1 && manifest.plugins === undefined ||
        manifest.format === 2 && Array.isArray(manifest.plugins) && manifest.plugins.length)) {
    throw new Error("Check title, lang, format and plugins in _starter/manifest.json. Only format 2 takes a non-empty list of plugins.");
  }
  if (destination === "--config") return starterConfig(manifest);

  if (!destination.endsWith(".zip")) throw new Error("Choose a new .zip file outside the site folder.");
  const output = await checkDestination(root, destination);
  const files = await folderContents(root);
  if (files["webette.settings.json"]) {
    throw new Error("Personal settings found. Remove webette.settings.json from the copy you intend to share.");
  }
  const config = checkCartridgeConfig(files, manifest);
  for (const { readme } of config.plugins) {
    const { missing } = pluginHeader(new TextDecoder().decode(files[readme]));
    if (missing.length) throw new Error(`${readme} is missing these header fields: ${missing.join(", ")}`);
  }

  const temp = await mkdtemp(join(tmpdir(), "webette-cartridge-"));
  try {
    const file = join(temp, "project.zip");
    await writeFile(file, packFiles(files));
    const result = await cartridgeSlot().insert(file);
    if (!result.ok) {
      if (result.reason === "version") throw new Error(`The cartridge requires webette ${manifest.webette}.`);
      throw new Error("The console rejected this ZIP. Check the manifest, label, file types and size limits.");
    }
    await copyFile(file, output, constants.COPYFILE_EXCL);
    return `${result.data.name} · ${Object.keys(files).length} files · ${output}\n`;
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  try {
    const [source, target, extra] = process.argv.slice(2);
    if (!source || !target || extra) {
      throw new Error("Usage: bun run scripts/pack-cartridge.ts <site> <output.zip | --config>");
    }
    process.stdout.write(await packCartridge(source, target));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
