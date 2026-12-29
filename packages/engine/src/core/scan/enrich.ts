/**
 * Enrichment pass from raw scan shapes to public model blocks/entries/collections.
 */

import * as path from "node:path";
import { normalizeName, normalizeSlugWords, normalizeSlug } from "../../utils/naming";
import { normalizePosixPath } from "../../utils/path";
import type { Block, Collection, Entry, Site } from "../model";
import type { CollectionConfig, RawBlock, RawCollection, RawEntry } from "./internal-types";

export function buildConfigIndex(site: Site): Map<string, CollectionConfig> {
  const map = new Map<string, CollectionConfig>();
  const raw = site.config?.collections;
  if (!raw || typeof raw !== "object") return map;

  for (const [key, value] of Object.entries(raw)) {
    if (!value || typeof value !== "object") continue;
    const cfg = value as CollectionConfig;
    const normalizedKey = normalizePosixPath(key);
    const normalizedPath =
      typeof cfg.path === "string" && cfg.path ? normalizePosixPath(cfg.path) : undefined;
    map.set(normalizedPath ?? normalizedKey, cfg);
  }

  return map;
}

// Keep a literal "Cafe-2" available when both "Café" and "Cafe" occur.
// A counter per base alone can give two different items the same result.
function namePicker(bases: string[], occupied: Iterable<string> = [], separator = "-") {
  const preferred = new Set(bases);
  const taken = new Set(occupied);
  const next = new Map<string, number>();
  return (base: string) => {
    let candidate = base;
    let suffix = next.get(base) ?? 2;
    if (taken.has(candidate)) {
      do {
        candidate = base + separator + suffix++;
      } while (taken.has(candidate) || preferred.has(candidate));
      next.set(base, suffix);
    }
    taken.add(candidate);
    return candidate;
  };
}

function idPicker(prefix: string) {
  const pick = namePicker([], [], "_");
  return (slug: string) => pick(prefix + normalizeSlugWords(slug).replace(/-/g, "_"));
}

function blockName(block: RawBlock) {
  return normalizeName(block.ext ? path.parse(block.rawName).name : block.rawName);
}

function collectSlugs(blocks: RawBlock[], result: string[] = []) {
  for (const block of blocks) {
    result.push(normalizeSlug(blockName(block)));
    if (block.subBlocks) collectSlugs(block.subBlocks, result);
  }
  return result;
}

export function enrichBlocks(rawBlocks: RawBlock[]): Block[] {
  const pickSlug = namePicker(collectSlugs(rawBlocks));
  const pickId = idPicker("blk__");

  const walk = (blocks: RawBlock[]): Block[] =>
    blocks.map((blk) => {
      const name = blockName(blk);
      const slug = pickSlug(normalizeSlug(name));
      const id = pickId(slug);
      const subBlocks = blk.subBlocks ? walk(blk.subBlocks) : undefined;

      return {
        id,
        rawName: blk.rawName,
        name,
        slug,
        type: blk.type,
        ext: blk.ext,
        path: blk.path,
        ...(blk.skipRender ? { skipRender: true } : {}),
        ...(subBlocks ? { subBlocks } : {}),
      };
    });

  return walk(rawBlocks);
}

export function enrichEntries(rawEntries: RawEntry[], childRoutes?: Set<string>): Entry[] {
  const pickSlug = namePicker(rawEntries.map(entry => normalizeSlug(normalizeName(entry.rawName))), childRoutes);
  const pickId = idPicker("ent__");
  return rawEntries.map((raw) => {
    const name = normalizeName(raw.rawName);
    const slug = pickSlug(normalizeSlug(name));
    const id = pickId(slug);
    const blocks = enrichBlocks(raw.blocks);

    return {
      id,
      rawName: raw.rawName,
      name,
      slug,
      path: raw.path,
      blocks,
      ...(raw.description ? { description: raw.description } : {}),
      ...(raw.displayName ? { displayName: raw.displayName } : {}),
      ...(raw.tags ? { tags: raw.tags } : {}),
      ...(raw.isDraft ? { isDraft: true } : {}),
      ...(raw.isUnlisted ? { isUnlisted: true } : {}),
    };
  });
}

export function enrichFolders(
  rawCollections: RawCollection[],
  rawRootEntries: RawEntry[],
  configIndex: Map<string, CollectionConfig>
): { collections: Collection[]; rootEntries: Entry[] } {
  const siblings = new Map<string, string[]>();
  const folders = rawCollections.map(raw => {
    const matchConfig =
      configIndex.get(raw.path) ?? configIndex.get(normalizePosixPath(raw.rawName));

    const configuredName =
      matchConfig?.name && typeof matchConfig.name === "string"
        ? normalizeName(matchConfig.name)
        : undefined;
    const name = configuredName ?? normalizeName(raw.rawName);

    const configuredSlug =
      matchConfig?.slug && typeof matchConfig.slug === "string"
        ? normalizeSlug(matchConfig.slug)
        : undefined;
    const baseSlug = configuredSlug ?? normalizeSlug(name);
    const parent = raw.path.split("/").slice(0, -1).join("/");
    const names = siblings.get(parent) ?? [];
    names.push(baseSlug);
    siblings.set(parent, names);
    return { raw, parent, name, baseSlug, route: matchConfig?.route };
  });

  // Collection keys are global (indexes, templates, history). An address
  // only competes with the other folders under its own parent.
  const key = namePicker(folders.map(folder => folder.baseSlug));
  const pickId = idPicker("col__");
  const segments = new Map([...siblings].map(([parent, names]) => [parent, namePicker(names)]));
  const childRoutes = new Map<string, Set<string>>();
  const named = folders.map(({ raw, name, baseSlug, parent, route }) => {
    const slug = key(baseSlug);
    const routeSlug = segments.get(parent)!(baseSlug);
    const taken = childRoutes.get(parent) ?? new Set<string>();
    const override = typeof route === "string" ? route.trim().replace(/^\/+|\/+$/g, "") : "";
    taken.add(override || routeSlug);
    childRoutes.set(parent, taken);
    return { raw, name, slug, routeSlug };
  });

  const collections = named.map(({ raw, name, slug, routeSlug }) => {
    const id = pickId(slug);
    const entries = enrichEntries(raw.entries, childRoutes.get(raw.path));
    const isUnlisted = !!raw.isUnlisted;
    const entriesWithUnlisted = isUnlisted
      ? entries.map((entry) => ({ ...entry, isUnlisted: true }))
      : entries;
    const assets = raw.assets ? enrichBlocks(raw.assets) : undefined;

    return {
      id,
      rawName: raw.rawName,
      name,
      slug,
      ...(slug !== routeSlug ? { routeSlug } : {}),
      path: raw.path,
      entries: entriesWithUnlisted,
      ...(assets ? { assets } : {}),
      ...(raw.description ? { description: raw.description } : {}),
      ...(raw.displayName ? { displayName: raw.displayName } : {}),
      ...(isUnlisted ? { isUnlisted: true } : {}),
    };
  });
  return { collections, rootEntries: enrichEntries(rawRootEntries, childRoutes.get("")) };
}
