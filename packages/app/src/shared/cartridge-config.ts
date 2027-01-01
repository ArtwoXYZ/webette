/** Read a cartridge's settings without importing the site or any of its plugins. */
import type { StarterManifest } from "./cartridge";
import { portableName } from "./portable-name";

type Files = Record<string, Uint8Array>;

/** Give the console the relative path, without forwarding arbitrary error text from a ZIP. */
export class CartridgeFileError extends Error {
  constructor(key: string, readonly file: string, readonly reason: "missingFile" | "emptyFile") {
    super((reason === "emptyFile" ? "Empty" : "Missing") + " file for " + key + ": " + file);
  }
}

function object(value: unknown, key: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Expected an object for " + key + " in webette.config.ts.");
  }
  return value as Record<string, unknown>;
}

function readConfig(bytes?: Uint8Array) {
  const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  const literal = /^\s*export\s+default\s*(\{[\s\S]*\})\s*;?\s*$/.exec(text)?.[1];
  if (literal) {
    try {
      return object(JSON.parse(literal, (key, value) => {
        // This key changes the prototype in a module, unlike in JSON.
        if (key === "__proto__") throw new Error(key);
        return value;
      }), "the default export");
    } catch { /* Give the author a working example below. */ }
  }
  throw new Error("Use export default followed by a JSON object in webette.config.ts. Run with --config for an example.");
}

function relative(value: unknown, key: string, directory = false) {
  if (typeof value === "string") {
    const name = value.replace(/^\.\//, "");
    const path = directory ? name.replace(/\/$/, "") : name;
    if (path.split("/").every(portableName)) return path;
  }
  throw new Error("Use a relative path inside the cartridge for " + key + ".");
}

function required(files: Files, path: string, key: string) {
  const contents = files[path];
  if (!contents?.length) throw new CartridgeFileError(key, path, contents ? "emptyFile" : "missingFile");
}

function checkTemplates(files: Files, value: unknown) {
  const templates = object(value, "templates");
  const root = templates.root === "." || templates.root === "./" ? "" : relative(templates.root, "templates.root", true) + "/";
  const defaults = object(templates.default, "templates.default");
  const check = (file: unknown, key: string, wrapper = false) => {
    const path = relative(file, key);
    // The engine opens the wrapper directly and registers the files in layout/ by name.
    if (!/\.hbs$/i.test(path) || (!wrapper && !/^layout\/[^/]+$/.test(path))) {
      throw new Error("Check " + key + ". Use " + (wrapper ? "a .hbs file." : "a .hbs file directly inside layout/."));
    }
    required(files, root + path, key);
  };
  for (const role of ["wrapper", "layout", "index", "notFound", "accessForbidden"]) {
    check(defaults[role], "templates.default." + role, role === "wrapper");
  }
  const custom = templates.custom === undefined ? {} : object(templates.custom, "templates.custom");
  const index = custom.index === undefined ? {} : object(custom.index, "templates.custom.index");
  for (const key of ["root", "collections"]) {
    if (index[key] !== undefined) check(index[key], "templates.custom.index." + key);
  }
  const entries = (map: unknown, key: string) => {
    if (map !== undefined) for (const [id, file] of Object.entries(object(map, key))) check(file, key + "." + id);
  };
  entries(index.collection, "templates.custom.index.collection");
  entries(custom.entry, "templates.custom.entry");

  if (templates.assets === undefined) return;
  const assets = object(templates.assets, "templates.assets");
  const base = typeof assets.publicBase === "string" ? assets.publicBase.replace(/^\//, "") : undefined;
  relative(base, "templates.assets.publicBase", true);
  return root + relative(assets.dir, "templates.assets.dir", true) + "/";
}

function checkPlugins(files: Files, value: unknown, ids: string[], assets?: string) {
  const paths = value === undefined ? [] : value;
  const modules: { id: string; file: string }[] = [];
  if (Array.isArray(paths)) {
    for (const path of paths) {
      const file = relative(path, "plugins");
      modules.push({ id: file.split("/").at(-1)!.slice(0, -3), file });
    }
  } else {
    // The engine derives IDs from folder names in directory mode. Require a
    // single module per folder so its choice never depends on a fallback.
    const prefix = relative(object(paths, "plugins").dir, "plugins.dir", true) + "/";
    const dir = prefix.toLowerCase();
    const browser = assets?.toLowerCase();
    if (!ids.length || (browser && (browser.startsWith(dir) || dir.startsWith(browser)))) {
      throw new Error("Keep plugins.dir separate from browser scripts and list its plugins in the manifest.");
    }
    for (const file of Object.keys(files)) {
      if (!file.startsWith(prefix) || !file.endsWith(".js")) continue;
      const parts = file.slice(prefix.length).split("/");
      if (parts.length !== 2) throw new Error("Use one subfolder per plugin in " + prefix);
      modules.push({ id: parts[0]!, file });
    }
    modules.sort((a, b) => a.id.localeCompare(b.id));
  }
  if (modules.length !== ids.length || modules.some(({ file, id }, i) =>
      !file.endsWith(".js") || id !== ids[i] || (assets && file.toLowerCase().startsWith(assets.toLowerCase())))) {
    throw new Error("List the same plugins in the same order in webette.config.ts and _starter/manifest.json.");
  }
  return modules.map(({ file }) => {
    const folder = file.slice(0, file.lastIndexOf("/") + 1);
    const readme = folder + "README.md";
    required(files, file, "plugins");
    required(files, readme, file);
    return { file, readme, folder };
  });
}

// Icons are local source files, unlike a social image or a link.
function checkMedia(files: Files, config: Record<string, unknown>, site: Record<string, unknown>) {
  for (const [key, value] of Object.entries({ images: config.images, audio: config.audio, video: config.video, "site.icons": site.icons })) {
    if (!value || typeof value !== "object") continue;
    const { outputDir, source } = object(value, key);
    if (outputDir !== undefined) relative(outputDir, key + ".outputDir");
    if (key !== "site.icons" || source === undefined) continue;
    const check = (v: unknown) => required(files, relative(v, "site.icons.source"), "site.icons.source");
    if (typeof source === "string") check(source);
    else for (const group of Object.values(object(source, "site.icons.source"))) {
      if (typeof group === "string") check(group);
      else Object.values(object(group, "site.icons.source")).forEach(check);
    }
  }
}

export function checkCartridgeConfig(files: Files, manifest: StarterManifest) {
  const config = readConfig(files["webette.config.ts"]);
  const site = object(config.site, "site");
  if (site.publicModel !== undefined && typeof site.publicModel !== "boolean") {
    throw new Error("Set site.publicModel to true or false.");
  }
  if (site.title !== manifest.title || site.lang !== manifest.lang) {
    throw new Error("Match site.title and site.lang to title and lang in _starter/manifest.json.");
  }
  checkMedia(files, config, site);
  const assets = checkTemplates(files, config.templates);
  const plugins = checkPlugins(files, config.plugins, manifest.plugins ?? [], assets);
  return { assets, plugins };
}
