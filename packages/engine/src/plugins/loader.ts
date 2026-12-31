/**
 * Plugin loader: imports ESM plugin modules from disk.
 */

import * as path from "node:path";
import * as fs from "node:fs/promises";
import { loadModuleFresh } from "../utils/load-module";
import type { Plugin, LoadedPlugin } from "./types";
import type { Logger } from "../logging/logger";

interface PluginDescriptor {
  pluginPath: string;
  readmePath: string;
  id: string;
}

interface PluginMetadata {
  name?: string;
  author?: string;
  license?: string;
  version?: string;
}

const METADATA_FIELDS: { key: keyof PluginMetadata; pattern: RegExp }[] = [
  { key: "name", pattern: /\*\*Name\*\*:\s*(.+)/i },
  { key: "author", pattern: /\*\*Author\*\*:\s*(.+)/i },
  { key: "license", pattern: /\*\*License\*\*:\s*(.+)/i },
  { key: "version", pattern: /\*\*Version\*\*:\s*(.+)/i },
];

const REQUIRED_METADATA_FIELDS: (keyof PluginMetadata)[] = ["name", "version", "author", "license"];

async function importPlugin(modulePath: string, logger: Logger): Promise<Plugin> {
  try {
    const mod = await loadModuleFresh(modulePath);
    const plugin = "default" in mod ? mod.default : mod;
    if (!plugin || typeof plugin !== "object" || Array.isArray(plugin)) {
      throw new Error("Expected a plugin object");
    }
    return plugin as Plugin;
  } catch (err) {
    logger.error("build.pluginImportFailed", { path: modulePath, error: String(err) });
    throw new Error(`Cannot load plugin ${modulePath}: ${String(err)}`, { cause: err });
  }
}

// Cartridge authors can check the same header without importing the module.
export function pluginHeader(content: string) {
  const metadata: PluginMetadata = {};
  for (const line of content.split("\n")) {
    for (const field of METADATA_FIELDS) {
      const match = line.match(field.pattern);
      if (match?.[1]) metadata[field.key] = match[1].trim();
    }
    if (line.startsWith("##") || (!line.trim() && Object.keys(metadata).length)) break;
  }
  const missing = REQUIRED_METADATA_FIELDS.filter(field => !metadata[field]);
  return { metadata, missing };
}

async function parsePluginMetadata(readmePath: string, logger: Logger) {
  try {
    return pluginHeader(await fs.readFile(readmePath, "utf8"));
  } catch (err) {
    logger.warn("build.pluginReadmeParseError", { path: readmePath, error: String(err) });
    return pluginHeader("");
  }
}

async function scanPluginsDirectory(pluginsDir: string, logger: Logger): Promise<PluginDescriptor[]> {
  const descriptors: PluginDescriptor[] = [];

  try {
    const entries = await fs.readdir(pluginsDir, { withFileTypes: true });

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;

      const folderPath = path.join(pluginsDir, entry.name);
      const folderEntries = await fs.readdir(folderPath);

      const files = folderEntries.filter(f => /\.m?js$/.test(f)).sort();
      const jsFile = files.find(f => path.parse(f).name === entry.name)
        ?? files.find(f => path.parse(f).name === "index")
        ?? files[0];
      if (!jsFile) continue;

      const readmeFile = folderEntries.find(f => f.toLowerCase() === 'readme.md');
      if (!readmeFile) {
        logger.warn("build.pluginMissingReadme", { folder: entry.name });
        continue;
      }

      descriptors.push({
        pluginPath: path.join(folderPath, jsFile),
        readmePath: path.join(folderPath, readmeFile),
        id: entry.name,
      });
    }

    // Sort alphabetically by id for deterministic order
    return descriptors.sort((a, b) => a.id.localeCompare(b.id));
  } catch (err) {
    logger.warn("build.pluginScanDirError", { dir: pluginsDir, error: String(err) });
    return [];
  }
}

async function resolveDescriptorsFromPaths(
  paths: string[],
  rootDir: string,
  logger: Logger
): Promise<PluginDescriptor[]> {
  const descriptors: PluginDescriptor[] = [];

  for (const rel of paths) {
    const absPath = path.isAbsolute(rel) ? rel : path.join(rootDir, rel);
    const id = path.parse(absPath).name;
    const dir = path.dirname(absPath);
    const readmePath = path.join(dir, "README.md");

    try {
      await fs.access(readmePath);
    } catch {
      logger.warn("build.pluginMissingReadme", { folder: id });
      continue;
    }

    descriptors.push({ pluginPath: absPath, readmePath, id });
  }

  return descriptors;
}

export function resolvePluginSources(
  plugins: string[] | { dir: string } | undefined
): { pluginPaths?: string[]; pluginsDir?: string } {
  if (!plugins) return {};
  if (Array.isArray(plugins)) return { pluginPaths: plugins };
  return { pluginsDir: plugins.dir };
}

export async function loadPlugins(options: {
  rootDir: string;
  pluginPaths?: string[];
  pluginsDir?: string;
  logger: Logger;
}): Promise<LoadedPlugin[]> {
  const { rootDir, pluginPaths, pluginsDir, logger } = options;

  // Phase 1: Resolve descriptors
  let descriptors: PluginDescriptor[] = [];

  if (pluginsDir) {
    const absDir = path.isAbsolute(pluginsDir) ? pluginsDir : path.join(rootDir, pluginsDir);
    descriptors = await scanPluginsDirectory(absDir, logger);
  } else if (pluginPaths && pluginPaths.length > 0) {
    descriptors = await resolveDescriptorsFromPaths(pluginPaths, rootDir, logger);
  }

  // Phase 2: Import + enrich (unified for both paths)
  const loaded: LoadedPlugin[] = [];

  for (const desc of descriptors) {
    const plugin = await importPlugin(desc.pluginPath, logger);

    const { metadata, missing } = await parsePluginMetadata(desc.readmePath, logger);

    if (missing.length > 0) {
      logger.warn("build.pluginMetadataIncomplete", {
        folder: desc.id,
        missing: missing.join(", "),
      });
      continue;
    }

    const pluginId = plugin.pluginId ?? desc.id;
    if (loaded.some(item => item.pluginId === pluginId)) {
      throw new Error(`Two plugins use the name "${pluginId}". Choose a different pluginId.`);
    }

    loaded.push({
      ...plugin,
      pluginId,
      metadata: {
        name: metadata.name!,
        author: metadata.author,
        license: metadata.license,
        version: metadata.version,
        folder: desc.id,
      },
    });
  }

  return loaded;
}
