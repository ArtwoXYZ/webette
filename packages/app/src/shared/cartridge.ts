/** A starter is a small, ready-to-open site with a label. Never run code to inspect it. */
import { portableName } from "./portable-name";
import * as path from "node:path";
import { lstat, mkdir, readFile, rmdir, unlink, writeFile } from "node:fs/promises";
import { unzipSync, zipSync } from "fflate";
import { loadVersion } from "webette";

const maxZip = 16 * 1024 * 1024;
const maxFiles = 256;
const maxBytes = 64 * 1024 * 1024;
const manifestPath = "_starter/manifest.json";
const labelPath = "_starter/label.png";

export type StarterManifest = {
  id: string;
  name: string;
  description: string;
  author: string;
  license: string;
  webette: string;
  label: string;
  preview: string;
  title: string;
  lang: string;
} & ({ format: 1; plugins?: never } | { format: 2; plugins: string[] });

export type Cartridge = StarterManifest & { picture: string; token: string; hasGuide: boolean };
export type StarterResult<T> = { ok: true; data: T } |
  { ok: false; reason: "invalid" | "version" | "name" | "exists" | "write" | "changed" | "untrusted" };

// Use one reproducible, data-only configuration for every starter. Existing
// sites and personal edits still use the full TypeScript loader as usual.
export function starterConfig({ title, lang, plugins }: Pick<StarterManifest, "title" | "lang"> & { plugins?: string[] }) {
  const config = {
    site: { title, lang },
    templates: {
      root: "_templates",
      assets: { dir: "assets", publicBase: "/assets" },
      default: {
        wrapper: "wrapper/wrapper.hbs", layout: "layout/post.hbs", index: "layout/index.hbs",
        notFound: "layout/not-found.hbs", accessForbidden: "layout/access-forbidden.hbs",
      },
    },
    ...(plugins && {
      images: { requiresImageEngine: true, quality: 87, sizes: { small: 360, medium: 880, large: 1280 } },
      plugins: plugins.map(id => `_plugins/${id}/${id}.js`),
    }),
    tags: { generatePages: false },
  };
  return "export default " + JSON.stringify(config, null, 2) + ";\n";
}

/** Sorted names and a constant ZIP timestamp keep identical builds byte-identical. */
export function packFiles(files: Record<string, Uint8Array>) {
  const names = Object.keys(files).sort();
  // Some versions of unzip still read UTF-8 filenames as a DOS code page
  // when the archive reports MS-DOS as its source.
  const unicode = names.some(name => /[^\x00-\x7f]/.test(name));
  return zipSync(Object.fromEntries(names.map(name => [name, files[name]!])), {
    level: 6, mtime: new Date(2026, 0, 1),
    ...(unicode ? { os: 3, attrs: 0o100644 << 16 } : {}),
  });
}

function portablePath(name: string) {
  const segments = name.split("/");
  return name.length <= 220 && segments.length <= 12 && segments.every(portableName) &&
    segments.at(-1)!.includes(".");
}

// Only the declared entry points may run during a build. Browser scripts
// live with the template and never enter the plugin list.
function allowedFile(name: string, plugins?: string[]) {
  if (/^_(public|model)(?:\/|$)/i.test(name)) return false;
  if (/^_plugins(?:\/|$)/i.test(name)) {
    const [root, id, file, extra] = name.split("/");
    return root === "_plugins" && id && plugins?.includes(id) && !extra &&
      (file === id + ".js" || file === "README.md" || file === "LICENSE.txt" || file === "NOTICE.txt");
  }
  if (plugins && (/^_templates\/assets\/.+\.js$/.test(name) ||
      /^_logo\/(?:icone|logo|symbole)\.svg$/i.test(name) ||
      /\.(?:mp4|webm|mp3|wav|ogg|flac|m4a|aac)$/i.test(name))) return true;
  return name === "webette.config.ts" || name === manifestPath ||
    /\.(?:md|txt|webt|hbs|css|woff2|jpg|jpeg|png|webp|gif|avif|ico)$/i.test(name);
}

function unpack(bytes: Uint8Array) {
  if (!bytes.length || bytes.length > maxZip) throw new Error("size");
  let size = 0;
  let count = 0;
  const seen = new Set<string>();
  const sizes = new Map<string, number>();
  const files = unzipSync(bytes, {
    filter({ name, attrs, originalSize, size: compressed, compression }) {
      const mode = (attrs >>> 16) & 0xf000;
      if (++count > maxFiles || (size += originalSize) > maxBytes || !Number.isSafeInteger(size) ||
          (compression === 0 && compressed !== originalSize)) throw new Error("size");
      if (name.endsWith("/") && (!mode || mode === 0x4000)) return false;
      const key = name.normalize("NFC").toLowerCase();
      if ((mode && mode !== 0x8000) || !portablePath(name) || seen.has(key)) throw new Error("path");
      seen.add(key);
      sizes.set(name, originalSize);
      return true;
    },
  });
  for (const [name, length] of sizes) {
    if (files[name]?.length !== length) throw new Error("truncated");
  }
  const decode = (name: string) => new TextDecoder("utf-8", { fatal: true }).decode(files[name]);
  if (!files[manifestPath]?.length || files[manifestPath].length > 4096) throw new Error("metadata");
  const manifest: StarterManifest = JSON.parse(decode(manifestPath));
  const short = (value: string, limit: number) => typeof value === "string" &&
    value.length > 0 && value.length <= limit && !/[\x00-\x1f]/.test(value);
  const slug = (id: string) => short(id, 48) && /^[a-z][a-z0-9-]*$/.test(id);
  if (!slug(manifest.id) ||
      !short(manifest.name, 60) || !short(manifest.description, 230) ||
      !short(manifest.author, 80) || !short(manifest.license, 60) ||
      !short(manifest.title, 100) || !short(manifest.lang, 32) || !/^[a-z]{2,8}(-[a-z0-9]{1,8})*$/i.test(manifest.lang) ||
      !short(manifest.webette, 20) || !/^\d{4}\.\d{1,2}\.\d+$/.test(manifest.webette) ||
      manifest.label !== labelPath || manifest.preview !== labelPath) throw new Error("metadata");

  const plugins = manifest.plugins;
  if (manifest.format === 2) {
    if (!Array.isArray(plugins) || !plugins.length || new Set(plugins).size !== plugins.length ||
        !plugins.every(id => slug(id) && files[`_plugins/${id}/${id}.js`]?.length)) throw new Error("plugins");
  } else if (manifest.format !== 1 || plugins !== undefined) throw new Error("format");
  for (const name of sizes.keys()) if (!allowedFile(name, plugins)) throw new Error("path");

  for (const required of [
    "README.md", "_templates/wrapper/wrapper.hbs", "_templates/layout/post.hbs",
    "_templates/layout/index.hbs", "_templates/layout/access-forbidden.hbs", "_templates/layout/not-found.hbs",
  ]) if (!files[required]?.length) throw new Error("incomplete");
  if (decode("webette.config.ts").replaceAll("\r\n", "\n") !== starterConfig(manifest)) throw new Error("config");

  const image = files[labelPath];
  if (!image || image.length < 24 || image.length > 1024 * 1024 ||
      Buffer.from(image.subarray(0, 8)).toString("hex") !== "89504e470d0a1a0a") throw new Error("label");
  const header = new DataView(image.buffer, image.byteOffset);
  if (header.getUint32(12) !== 0x49484452 || !header.getUint32(16) || !header.getUint32(20) ||
      header.getUint32(16) > 1600 || header.getUint32(20) > 1200) throw new Error("dimensions");
  return { files, manifest, picture: "data:image/png;base64," + Buffer.from(image).toString("base64") };
}

async function archive(file: string) {
  const info = await lstat(file);
  if (!info.isFile() || info.size > maxZip) throw new Error("size");
  const bytes = await readFile(file);
  return { ...unpack(bytes), revision: new Bun.CryptoHasher("sha256").update(bytes).digest("hex") };
}

/** Every destination is new. Roll back only paths this installation has created. */
async function install(folder: string, files: Record<string, Uint8Array>) {
  await mkdir(folder);
  const created: string[] = [];
  const dirs = new Set([folder]);
  try {
    for (const [name, bytes] of Object.entries(files)) {
      const parts = name.split("/");
      const file = parts.pop()!;
      let dir = folder;
      for (const part of parts) {
        dir = path.join(dir, part);
        if (!dirs.has(dir)) {
          await mkdir(dir);
          dirs.add(dir);
        }
      }
      const target = path.join(dir, file);
      await writeFile(target, bytes, { flag: "wx" });
      created.push(target);
    }
  } catch (error) {
    for (const file of created) await unlink(file).catch(() => {});
    for (const dir of [...dirs].reverse()) await rmdir(dir).catch(() => {});
    throw error;
  }
}

export function cartridgeSlot() {
  let selected: { file: string; revision: string; token: string; needsTrust: boolean } | undefined;
  let generation = 0;
  let writing = false;
  return {
    eject() {
      generation++;
      selected = undefined;
    },
    async insert(file: string): Promise<StarterResult<Cartridge>> {
      const ticket = ++generation;
      selected = undefined;
      try {
        const { manifest, picture, revision, files } = await archive(file);
        if (ticket !== generation) return { ok: false, reason: "changed" };
        const installed = loadVersion().split(".").map(Number);
        const needed = manifest.webette.split(".").map(Number);
        for (let i = 0; i < 3; i++) {
          if (needed[i]! > installed[i]!) return { ok: false, reason: "version" };
          if (needed[i]! < installed[i]!) break;
        }
        const token = crypto.randomUUID();
        selected = { file, revision, token, needsTrust: manifest.format === 2 };
        const hasGuide = Object.keys(files).some(path => /^_guide\/(?:(?:en|fr)\/)?[^/]+\.md$/i.test(path));
        return { ok: true, data: { ...manifest, picture, token, hasGuide } };
      } catch {
        return { ok: false, reason: "invalid" };
      }
    },
    async create(parent: string, name: string, token: string, trusted = false): Promise<StarterResult<string>> {
      if (!portableName(name)) return { ok: false, reason: "name" };
      const current = selected;
      if (!current || current.token !== token) return { ok: false, reason: "changed" };
      if (current.needsTrust && trusted !== true) return { ok: false, reason: "untrusted" };
      const source = await archive(current.file).catch(() => undefined);
      if (writing || current !== selected) return { ok: false, reason: "changed" };
      if (source?.revision !== current.revision) {
        selected = undefined;
        return { ok: false, reason: "changed" };
      }
      try {
        writing = true;
        if (!path.isAbsolute(parent) || !(await lstat(parent)).isDirectory()) throw new Error("folder");
        if (current !== selected) return { ok: false, reason: "changed" };
        const folder = path.join(parent, name);
        await install(folder, source.files);
        if (selected === current) selected = undefined;
        return { ok: true, data: folder };
      } catch (error) {
        return { ok: false, reason: (error as NodeJS.ErrnoException).code === "EEXIST" ? "exists" : "write" };
      } finally {
        writing = false;
      }
    },
  };
}
