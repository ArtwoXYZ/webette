/** The console edits a small JSON file. The site's TypeScript remains the author's. */
import * as path from "node:path";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import type { WebetteEnv } from "./env";
import type { WebetteConfigFile } from "./site";
import type { Site } from "../core/model";
import { resolveTemplatesConfig } from "../core/templates/config";
import { checkLocalPath } from "../utils/fs";

const file = "webette.settings.json";
const previousFile = ".webette/settings.previous.json";

type Scalar = boolean | number | string;
type Values = Record<string, Scalar>;
type Sections = Record<string, Values>;

export interface SettingsSnapshot {
  values: Sections;
  overrides: Sections;
  layouts: string[];
  revision: string;
  canUndo: boolean;
}

export type SettingsEdit = {
  revision: string;
  changes: Record<string, Record<string, Scalar | null>>;
} | { revision: string; undo: true };

export class SettingsChanged extends Error {}

const bool = (v: unknown) => typeof v === "boolean";
const text = (value: unknown) => typeof value === "string" && value.length <= 512 && !/[\x00-\x1f]/.test(value);
const integer = (min: number, max: number) => (v: unknown) =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
const layout = (v: unknown) => typeof v === "string" && /^layout\/[^./\\][^/\\:]*\.hbs$/i.test(v);
const siteUrl = (v: unknown) => {
  if (v === "") return true;
  if (typeof v !== "string" || v.length > 2048) return false;
  try {
    const url = new URL(v);
    return ["http:", "https:"].includes(url.protocol) && !url.search && !url.hash && !url.username && !url.password;
  } catch {
    return false;
  }
};

const fields: Record<string, Record<string, (v: unknown) => boolean>> = {
  site: {
    title: v => text(v) && String(v).trim() !== "",
    author: text,
    lang: v => typeof v === "string" && /^[a-z]{2,8}(-[a-z0-9]{1,8})*$/i.test(v),
    url: siteUrl,
    publicModel: bool,
  },
  templates: { layout, index: layout },
  build: { generateIndex: bool, prettyPrint: bool, protectAssets: bool, writeHtaccess: bool, writeNginxSample: bool },
  serve: { port: integer(0, 65535), includeDrafts: bool },
  markdown: { treatTxtAsMarkdown: bool, headingShift: integer(-5, 5) },
  images: {
    format: v => typeof v === "string" && ["jpeg", "png", "webp", "avif"].includes(v),
    quality: integer(1, 100),
    reencodeDefault: bool,
  },
};

function record(input: unknown): input is Record<string, unknown> {
  return !!input && typeof input === "object" && !Array.isArray(input);
}

function applyChanges(source: Sections, changes: unknown, allowReset = false): Sections {
  if (!record(changes)) throw new Error(`Invalid ${file}`);
  const result = structuredClone(source);
  for (const [section, values] of Object.entries(changes)) {
    if (!Object.hasOwn(fields, section) || !record(values)) throw new Error(`Unknown setting: ${section}`);
    const group = fields[section]!;
    const target = result[section] ??= {};
    for (const [key, raw] of Object.entries(values)) {
      if (!Object.hasOwn(group, key)) throw new Error(`Unknown setting: ${section}.${key}`);
      if (raw === null && allowReset) {
        delete target[key];
        continue;
      }
      const value = typeof raw === "string" ? raw.trim() : raw;
      if (!group[key]!(value)) throw new Error(`Invalid setting: ${section}.${key}`);
      target[key] = value as Scalar;
    }
    if (!Object.keys(target).length) delete result[section];
  }
  return result;
}

async function read(root: string, name: string) {
  const info = await checkLocalPath(root, name);
  if (!info) return;
  if (!info.isFile() || info.size > 64 * 1024) throw new Error(`Invalid ${name}`);
  try {
    return applyChanges({}, JSON.parse(await readFile(path.join(root, name), "utf8")));
  } catch (error) {
    throw new Error(`Cannot read ${name}. ${String(error)}`, { cause: error });
  }
}

async function write(root: string, name: string, values: Sections) {
  await checkLocalPath(root, name);
  const target = path.join(root, name);
  await mkdir(path.dirname(target), { recursive: true });
  const temp = path.join(path.dirname(target), `.webette-settings-${crypto.randomUUID()}.tmp`);
  try {
    await writeFile(temp, JSON.stringify(values, null, 2) + "\n", { flag: "wx" });
    await rename(temp, target);
  } finally {
    await rm(temp, { force: true });
  }
}

export async function applySiteSettings(root: string, config: WebetteConfigFile) {
  const settings = await read(root, file);
  if (!settings) return;
  for (const key of ["site", "markdown", "images"] as const) {
    if (settings[key]) config[key] = { ...config[key], ...settings[key] };
  }
  if (settings.templates) {
    config.templates = {
      ...config.templates,
      default: { ...(config.templates?.default as object), ...settings.templates },
    };
  }
  return {
    ...(settings.build ? { build: settings.build } : {}),
    ...(settings.serve ? { serve: settings.serve } : {}),
  };
}

export function siteEnvironment(env: WebetteEnv, site: Site): WebetteEnv {
  const { build, serve } = site.config ?? {};
  return {
    ...env,
    build: { ...env.build, ...build, includeDrafts: serve?.includeDrafts ?? env.build.includeDrafts },
    serve: { ...env.serve, port: serve?.port ?? env.serve.port },
  };
}

/** A read returns only the editable fields. Never expose plugins or imported values to the console. */
export async function editSettings(
  root: string, config: WebetteConfigFile, env: WebetteEnv, edit?: unknown
): Promise<SettingsSnapshot> {
  const { site, markdown, images } = config;
  const { templates, siteTemplatesRoot } = resolveTemplatesConfig(env.templates, config.templates);
  const templateRoot = path.resolve(root, siteTemplatesRoot ?? templates.root);
  const available = await readdir(path.join(templateRoot, "layout"), { withFileTypes: true })
    .catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
      return [];
    });
  const layouts = available.filter(item => item.isFile() && layout("layout/" + item.name))
    .map(item => "layout/" + item.name).sort();
  const base: Sections = {
    site: {
      title: String(site?.title ?? "My Webette site"), author: String(site?.author ?? ""),
      lang: String(site?.lang ?? "en"), url: String(site?.url ?? ""),
      publicModel: site?.publicModel === true,
    },
    templates: { index: templates.default.index, layout: templates.default.layout },
    build: {
      generateIndex: env.build.generateIndex, prettyPrint: env.build.prettyPrint,
      protectAssets: env.build.protectAssets, writeHtaccess: env.build.writeHtaccess,
      writeNginxSample: env.build.writeNginxSample,
    },
    serve: { port: env.serve.port, includeDrafts: env.build.includeDrafts },
    markdown: { headingShift: Number(markdown?.headingShift ?? 0), treatTxtAsMarkdown: markdown?.treatTxtAsMarkdown !== false },
    images: {
      format: String(images?.format ?? "webp"), quality: Number(images?.quality ?? 80),
      reencodeDefault: images?.reencodeDefault === true,
    },
  };
  let overrides = await read(root, file) ?? {};
  const revision = () => Bun.hash(JSON.stringify([base, overrides, layouts])).toString(16);
  let canUndo = !!(await checkLocalPath(root, previousFile));
  if (edit !== undefined) {
    if (!record(edit) || edit.revision !== revision()) throw new SettingsChanged("Settings changed. Reopen this menu.");
    const next = edit.undo === true ? await read(root, previousFile) : applyChanges(overrides, edit.changes, true);
    if (!next) throw new Error("No saved settings to restore.");
    for (const value of Object.values(next.templates ?? {})) {
      if (!layouts.includes(String(value))) throw new Error(`Unknown layout: ${value}`);
    }
    if (JSON.stringify(next) !== JSON.stringify(overrides)) {
      await write(root, previousFile, overrides);
      await write(root, file, next);
      overrides = next;
      canUndo = true;
    }
  }
  const values = Object.fromEntries(Object.entries(base).map(([key, defaults]) =>
    [key, { ...defaults, ...overrides[key] }]));
  return { values, overrides, layouts, revision: revision(), canUndo };
}
