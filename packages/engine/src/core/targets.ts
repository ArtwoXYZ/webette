/**
 * Helpers to match collections/entries for internal targets (links, indexes, navigation).
 */

import * as path from "node:path";
import type { Collection, Entry, Site, Block } from "./model";
import { normalizeName, normalizeSlug } from "../utils/naming";

export type ParsedTarget =
  | { kind: "collection"; collectionName: string }
  | { kind: "entry"; collectionName?: string; entryName: string }
  | { kind: "block"; collectionName?: string; entryName?: string; blockName: string }
  | { kind: "url"; url: string };

export type ParsedInternal = {
  target: ParsedTarget | null;
  options: Record<string, string>;
  anchor?: string;
};

function decodeValue(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
}

// Option values may be wrapped in quotes as delimiters: title: "My title".
function stripSurroundingQuotes(value: string): string {
  const trimmed = value.trim();
  const first = trimmed[0];
  if (trimmed.length >= 2 && (first === '"' || first === "'") && trimmed.endsWith(first)) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function normalizeTargetName(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  const base = path.parse(trimmed).name;
  return normalizeName(base).toLowerCase();
}

// "coll" is an alias for "collection", "href" for "url".
function normalizeTargetKey(raw: string): "collection" | "entry" | "block" | "url" | undefined {
  if (raw === "collection" || raw === "coll") return "collection";
  if (raw === "entry") return "entry";
  if (raw === "block") return "block";
  if (raw === "url" || raw === "href") return "url";
  return undefined;
}

export function parseInternalReference(rawUrl: string): ParsedInternal | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const splitSegments = (raw: string): string[] => {
    const looksLikeKeyAt = (pos: number): boolean => {
      let end = pos;
      while (end < raw.length && /[A-Za-z0-9_-]/.test(raw[end] ?? "")) end += 1;
      if (end === pos) return false;
      while (end < raw.length && /\s/.test(raw[end] ?? "")) end += 1;
      return raw[end] === ":";
    };

    const result: string[] = [];
    let start = 0;
    for (let i = 0; i < raw.length; i += 1) {
      if (raw[i] !== ",") continue;
      let j = i + 1;
      while (j < raw.length && /\s/.test(raw[j] ?? "")) j += 1;
      if (looksLikeKeyAt(j)) {
        const segment = raw.slice(start, i).trim();
        if (segment) result.push(segment);
        start = j;
        i = j - 1;
      }
    }
    const tail = raw.slice(start).trim();
    if (tail) result.push(tail);
    return result;
  };

  const segments = splitSegments(trimmed);
  const data: Record<string, string> = {};
  const options: Record<string, string> = {};
  let anchor: string | undefined;

  const splitAnchor = (value: string): { value: string; anchor?: string } => {
    const idx = value.indexOf("#");
    if (idx <= 0) return { value };
    const base = value.slice(0, idx).trim();
    const hash = value.slice(idx + 1).trim();
    const anchor = hash ? normalizeSlug(hash) : undefined;
    return { value: base, anchor };
  };

  for (const seg of segments) {
    const [rawKey, ...rest] = seg.split(":");
    if (!rawKey || rest.length === 0) continue;
    const key = rawKey.trim().toLowerCase();
    const rawValue = rest.join(":").trim();
    const targetKey = normalizeTargetKey(key);
    const value = targetKey === "url" ? rawValue : decodeValue(rawValue);
    if (!value) continue;
    if (targetKey) {
      if (targetKey === "entry") {
        const split = splitAnchor(value);
        data[targetKey] = split.value;
        anchor = split.anchor ?? anchor;
      } else {
        data[targetKey] = value;
      }
    } else {
      options[key] = stripSurroundingQuotes(decodeValue(rawValue));
    }
  }

  if (Object.keys(data).length === 0) {
    const lower = trimmed.toLowerCase();
    const prefixes = ["collection:", "coll:", "entry:", "block:", "url:", "href:"] as const;
    const match = prefixes.find((prefix) => lower.startsWith(prefix));
    if (match) {
      const key = normalizeTargetKey(match.replace(":", ""))!;
      const rawValue = trimmed.slice(match.length).trim();
      const value = key === "url" ? rawValue : decodeValue(rawValue);
      if (value) {
        if (key === "entry") {
          const split = splitAnchor(value);
          data[key] = split.value;
          anchor = split.anchor ?? anchor;
        } else {
          data[key] = value;
        }
      }
    }
  }

  let target: ParsedTarget | null = null;
  if (data.url) {
    target = { kind: "url", url: data.url };
  } else if (data.block) {
    target = {
      kind: "block",
      collectionName: data.collection,
      entryName: data.entry,
      blockName: data.block,
    };
  } else if (data.entry) {
    target = {
      kind: "entry",
      collectionName: data.collection,
      entryName: data.entry,
    };
  } else if (data.collection) {
    target = { kind: "collection", collectionName: data.collection };
  }

  if (!target) return null;

  return { target, options, ...(anchor ? { anchor } : {}) };
}

// A folder can contain a dot or a numeric ordering prefix. Prefer its
// exact name before trying the name without the number, its slug or ID.
function matchFolder<T extends Collection | Entry>(folders: T[], name: string): T | undefined {
  const target = name.trim().toLowerCase();
  if (!target) return undefined;
  const plain = normalizeName(target);
  return folders.find(item => item.rawName.toLowerCase() === target)
    ?? folders.find(item => item.name.toLowerCase() === plain)
    ?? folders.find(item => item.slug === target || item.id === target);
}

export function matchCollection(site: Site, name: string): Collection | undefined {
  const folders = site.collections ?? [];
  const target = name.trim().replace(/^\/+|\/+$/g, "").toLowerCase();
  if (!target.includes("/")) return matchFolder(folders, target);
  // Match the whole path. Taking just the leaf could silently borrow the
  // text or picture from another branch with the same folder name.
  const plainPath = (value: string) => value.split("/").map(normalizeName).join("/");
  const plain = plainPath(target);
  return folders.find(folder => folder.path.toLowerCase() === target)
    ?? folders.find(folder => folder.route?.toLowerCase() === `/${target}/`)
    ?? folders.find(folder => plainPath(folder.path.toLowerCase()) === plain);
}

// Reserved keyword to explicitly target root entries (entries without collection).
export function isRootCollectionName(name: string): boolean {
  return name.trim().toLowerCase() === "root";
}

export function matchEntry(collection: Collection, name: string): Entry | undefined {
  return matchFolder(collection.entries.filter(entry => !entry.isIndex), name);
}

export function matchRootEntry(site: Site, name: string): Entry | undefined {
  return matchFolder(site.rootEntries ?? [], name);
}

export function matchBlock(entry: Entry, name: string): Block | undefined {
  let group = entry.blocks;
  let found: Block | undefined;
  for (const part of name.split("/")) {
    const target = normalizeTargetName(part);
    if (!target) return undefined;
    // A fully specified filename wins over matching a stem with another extension.
    found = group.find(block => block.rawName === part.trim())
      ?? group.find(block => normalizeName(block.rawName).toLowerCase() === normalizeName(part).toLowerCase())
      ?? group.find(block => [block.slug, block.id, block.name, block.rawName]
        .some(value => normalizeTargetName(value) === target));
    if (!found) return undefined;
    group = found.subBlocks ?? [];
  }
  return found;
}
