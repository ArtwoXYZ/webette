/** Build the downloads served by hub.webette.org from the same folders people inspect. */
import * as path from "node:path";
import { mkdir, readdir, readFile } from "node:fs/promises";
import { packFiles } from "../packages/app/src/shared/cartridge";

export const hub = path.resolve(import.meta.dir, "../websites/hub.webette.org");
export const assets = path.join(hub, "_templates/assets");
export const starters = ["blog", "portfolio", "feed", "guide", "game", "carnet"];
export const plugins = ["entry-dates", "rss", "standard-site", "video", "wayback"];

export async function folderContents(root: string, prefix = "") {
  const files: Record<string, Uint8Array> = {};
  async function visit(dir: string, rel: string) {
    for (const item of await readdir(dir, { withFileTypes: true })) {
      if (item.name.startsWith(".") || item.name === "_public" || item.name.endsWith(".log")) continue;
      const file = path.join(dir, item.name);
      const name = rel + item.name;
      if (item.isDirectory()) await visit(file, name + "/");
      else if (item.isFile()) files[name] = await readFile(file);
      else throw new Error(`Unexpected file in ${root}: ${name}`);
    }
  }
  await visit(root, prefix);
  return files;
}

export async function buildDownloads(destination: string) {
  const repo = path.resolve(import.meta.dir, "..");
  const file = async (name: string, content: Uint8Array) => {
    const target = path.join(destination, name);
    await mkdir(path.dirname(target), { recursive: true });
    await Bun.write(target, content);
  };
  // Keep the catalogue portable and its cartridges identical to the console's.
  for (const name of ["cartridge.css", "shell.svg", "socket.svg"]) {
    await file("cartridge/" + name, await readFile(path.join(repo, "packages/app/src/web/assets/cartridge", name)));
  }
  for (const id of starters) {
    const files = await folderContents(path.join(repo, "starters", id));
    await file(`previews/${id}.png`, files["_starter/label.png"]!);
    await file(`downloads/starter-${id}.zip`, packFiles(files));
  }
  for (const id of plugins) {
    const files = await folderContents(path.join(repo, "plugins", id), id + "/");
    files[id + "/LICENSE.txt"] = await readFile(path.join(repo, "LICENSE"));
    files[id + "/NOTICE.txt"] = await readFile(path.join(repo, "NOTICE"));
    await file(`downloads/plugin-${id}.zip`, packFiles(files));
  }
}

if (import.meta.main) {
  await buildDownloads(assets);
  console.log(`Packaged ${starters.length} starters and ${plugins.length} plugins in ${assets}.`);
}
