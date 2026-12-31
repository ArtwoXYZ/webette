/** Build the downloads served by hub.webette.org from the same folders people inspect. */
import * as path from "node:path";
import { mkdir, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { packFiles } from "../packages/app/src/shared/cartridge";
import { buildClean, copySite } from "./site-build";

export const hub = path.resolve(import.meta.dir, "../websites/hub.webette.org");
export const assets = path.join(hub, "_templates/assets");
export const starters = ["blog", "portfolio", "feed", "guide", "game", "carnet"];
export const plugins = ["entry-dates", "rss", "standard-site", "video", "wayback", "image-color"];
export const demos = ["portfolio", "game"];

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
  // Build the reviewed demos here. An ordinary hub build never runs cartridge code.
  for (const id of demos) {
    const temp = await mkdtemp(path.join(tmpdir(), "webette-demo-"));
    try {
      const root = path.join(temp, "site");
      await mkdir(root);
      await copySite(path.join(repo, "starters", id), root);
      const output = await buildClean(root, { destination: path.join(temp, "public") });
      const pages = await folderContents(output);
      await rm(path.join(destination, id), { recursive: true, force: true });
      for (const [name, contents] of Object.entries(pages)) {
        if (name === "sitemap.xml" || name === "404.html") continue;
        const body = name.endsWith(".html") ? demoPage(contents, "/assets/" + id) : contents;
        await file(id + "/" + name, body);
      }
    } finally {
      await rm(temp, { recursive: true, force: true });
    }
  }
  for (const id of plugins) {
    const source = id === "image-color" ? "starters/portfolio/_plugins" : "plugins";
    const files = await folderContents(path.join(repo, source, id), id + "/");
    files[id + "/LICENSE.txt"] = await readFile(path.join(repo, "LICENSE"));
    files[id + "/NOTICE.txt"] = await readFile(path.join(repo, "NOTICE"));
    await file(`downloads/plugin-${id}.zip`, packFiles(files));
  }
}

// Only the embedded copy lives in a subdirectory. Keep all the site's own
// links there, including the URLs used for keyboard navigation and animations.
function demoPage(bytes: Uint8Array, demo: string) {
  const url = (value: string) => /^\/(?!\/)/.test(value) ? demo + value : value;
  // The engine emits quoted attributes. Rewrite them in noscript as well,
  // where an HTML parser treats the fallback menu as a text node.
  const page = new TextDecoder().decode(bytes)
    .replace("</head>", '<meta name="robots" content="noindex"></head>')
    .replace(/\b(href|src|poster|data-route|data-motion|content|srcset)="([^"]*)"/g,
      (_, key: string, value: string) => {
        const path = key === "srcset" ? value.split(/,\s+/).map(url).join(", ") : url(value);
        return key + '="' + path + '"';
      });
  return new TextEncoder().encode(page);
}

if (import.meta.main) {
  await buildDownloads(assets);
  console.log(`Packaged ${starters.length} starters and ${plugins.length} plugins in ${assets}.`);
}
