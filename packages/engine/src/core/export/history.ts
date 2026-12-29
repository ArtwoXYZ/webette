/**
 * History persistence for timestamps/fingerprints across builds.
 */

import { createHash } from "node:crypto";
import { stat, readdir, readFile } from "node:fs/promises";
import * as path from "node:path";
import type { Block, Collection, Entry, Site } from "../model";

export interface HistoryRecord {
  fingerprint?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PreviousState {
  site?: HistoryRecord;
  collections: Record<string, HistoryRecord>;
  entries: Record<string, HistoryRecord & { isDraft?: boolean }>;
  blocks: Record<string, HistoryRecord>;
}

const emptyState: PreviousState = {
  site: undefined,
  collections: {},
  entries: {},
  blocks: {},
};

// The model uses a flat folder per collection. Its suffix can change
// when another branch gains a namesake, even if this address never moves.
function collectionKey(collection: Collection): string {
  return collection.route || collection.slug || collection.id;
}

function historyKeys(collections: Collection[] = []) {
  return new Map(collections.map(col => [col.slug || col.id, collectionKey(col)]));
}

function entryKey(collectionId: string, entry: { slug?: string; id?: string }): string {
  return `${collectionId}::${entry.slug || entry.id || ""}`;
}

function blockKey(entryFullKey: string, blockId?: string): string {
  return `${entryFullKey}::${blockId ?? ""}`;
}

function stableStringify(value: unknown): string {
  const seen = new WeakSet<object>();

  // Deterministic stringifier (sorted keys, guards cycles) so hashes stay stable
  const walk = (val: unknown): string => {
    if (val === null || typeof val === "number" || typeof val === "boolean") {
      return JSON.stringify(val);
    }
    if (typeof val === "string") return JSON.stringify(val);
    if (val instanceof Date) return JSON.stringify(val.toISOString());
    if (Array.isArray(val)) {
      return `[${val.map((item) => walk(item)).join(";")}]`;
    }
    if (typeof val === "object") {
      if (seen.has(val as object)) return '"[circular]"';
      seen.add(val as object);
      const entries = Object.keys(val as Record<string, unknown>)
        .sort()
        .map((key) => `${JSON.stringify(key)}:${walk((val as Record<string, unknown>)[key])}`);
      return `{${entries.join(";")}}`;
    }
    return JSON.stringify(String(val));
  };

  return walk(value);
}

function hashObject(value: unknown): string {
  const serialized = stableStringify(value);
  return createHash("sha1").update(serialized).digest("hex");
}

function nextTimestamps(prev: HistoryRecord | undefined, fingerprint: string, nowIso: string) {
  if (prev?.fingerprint === fingerprint) {
    return {
      createdAt: prev.createdAt ?? nowIso,
      updatedAt: prev.updatedAt ?? prev.createdAt ?? nowIso,
    };
  }

  return {
    createdAt: prev?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };
}

async function collectBlockState(
  blocks: Block[] | undefined,
  collectionId: string,
  entryId: string,
  target: PreviousState
) {
  if (!blocks) return;
  const entryFullKey = entryKey(collectionId, { id: entryId });

  const walk = (list: Block[]) => {
    for (const blk of list) {
      const key = blockKey(entryFullKey, blk.id);
      target.blocks[key] = {
        fingerprint: blk.fingerprint,
        createdAt: blk.createdAt,
        updatedAt: blk.updatedAt,
      };
      if (blk.subBlocks) {
        walk(blk.subBlocks);
      }
    }
  };

  walk(blocks);
}

// History keys of the entries that live outside collections. Root entries and
// index folders are exported in their own folders (see write-model.ts).
const ROOT_ENTRIES_KEY = "__root__";
const ROOT_INDEX_KEY = "__index__root";

function collectionIndexKey(collectionKeyValue: string): string {
  return `__index__${collectionKeyValue}`;
}

async function listJsonFiles(dir: string): Promise<string[]> {
  try {
    const files = await readdir(dir, { withFileTypes: true });
    return files.filter((f) => f.isFile() && f.name.endsWith(".json")).map((f) => f.name);
  } catch {
    return [];
  }
}

async function loadEntryState(filePath: string, historyKey: string, target: PreviousState) {
  try {
    const entry = JSON.parse(await readFile(filePath, "utf8")) as Entry;
    const entrySlug = entry.slug || entry.id;
    target.entries[entryKey(historyKey, { slug: entrySlug })] = {
      fingerprint: entry.fingerprint,
      isDraft: entry.isDraft,
      createdAt: entry.historyDates?.createdAt ?? entry.createdAt,
      updatedAt: entry.historyDates?.updatedAt ?? entry.updatedAt,
    };
    await collectBlockState(entry.blocks, historyKey, entrySlug, target);
  } catch {
    // missing or unreadable file: the entry is treated as new
  }
}

export async function loadPreviousState(exportDir: string): Promise<PreviousState> {
  const state: PreviousState = {
    collections: {},
    entries: {},
    blocks: {},
  };

  let keys = new Map<string, string>();
  try {
    const sitePath = path.join(exportDir, "site.json");
    const siteRaw = await readFile(sitePath, "utf8");
    const siteData = JSON.parse(siteRaw) as Partial<Site>;
    state.site = {
      fingerprint: (siteData as any).fingerprint,
      createdAt: (siteData as any).createdAt,
      updatedAt: (siteData as any).updatedAt,
    };
    keys = historyKeys(siteData.collections);
    for (const col of siteData.collections ?? []) {
      const key = collectionKey(col);
      if (!key) continue;
      state.collections[key] = {
        fingerprint: (col as any).fingerprint,
        createdAt: (col as any).createdAt,
        updatedAt: (col as any).updatedAt,
      };
    }
  } catch {
    // no prior site.json
  }

  const entriesRoot = path.join(exportDir, "entries");
  let collections: string[] = [];
  try {
    const dirs = await readdir(entriesRoot, { withFileTypes: true });
    collections = dirs.filter((d) => d.isDirectory()).map((d) => d.name);
  } catch {
    // no prior collection entries
  }

  for (const colDirName of collections) {
    const colDir = path.join(entriesRoot, colDirName);
    for (const file of await listJsonFiles(colDir)) {
      await loadEntryState(path.join(colDir, file), keys.get(colDirName) ?? colDirName, state);
    }
  }

  const rootEntriesDir = path.join(exportDir, "root-entries");
  for (const file of await listJsonFiles(rootEntriesDir)) {
    await loadEntryState(path.join(rootEntriesDir, file), ROOT_ENTRIES_KEY, state);
  }

  const indexesDir = path.join(exportDir, "indexes");
  await loadEntryState(path.join(indexesDir, "root.json"), ROOT_INDEX_KEY, state);
  const collectionIndexesDir = path.join(indexesDir, "collections");
  for (const file of await listJsonFiles(collectionIndexesDir)) {
    const slug = path.parse(file).name;
    await loadEntryState(
      path.join(collectionIndexesDir, file),
      collectionIndexKey(keys.get(slug) ?? slug),
      state
    );
  }

  return state;
}

async function fallbackBlockMeta(rootDir: string, block: Block) {
  // Used when readContent=false to avoid marking everything as changed
  const result: Record<string, unknown> = {};
  const fullPath = path.join(rootDir, block.path);
  try {
    const fileStat = await stat(fullPath);
    result.size = fileStat.size;
    result.mtimeMs = fileStat.mtimeMs;
  } catch {
    // ignore
  }
  return result;
}

async function computeBlockHistory(
  block: Block,
  ctx: {
    collectionKey: string;
    entryKey: string;
    previous: PreviousState;
    nowIso: string;
    rootDir: string;
    readContent: boolean;
  }
): Promise<Block> {
  const subBlocks = block.subBlocks
    ? await Promise.all(block.subBlocks.map((sub) => computeBlockHistory(sub, ctx)))
    : undefined;

  const contentForHash = block.content
    ? {
      raw: block.content.raw,
      html: block.content.html,
      ast: block.content.ast,
      meta: block.content.meta,
      variants: block.content.variants,
    }
    : ctx.readContent === false
      ? await fallbackBlockMeta(ctx.rootDir, block)
      : undefined;

  const fingerprint = hashObject({
    type: block.type,
    slug: block.slug,
    route: block.route,
    path: block.path,
    ext: block.ext,
    content: contentForHash,
    subBlocks: subBlocks?.map((b) => b.fingerprint),
  });

  const previousKey = blockKey(entryKey(ctx.collectionKey, { slug: ctx.entryKey }), block.id);
  const prev = ctx.previous.blocks[previousKey];
  const { createdAt, updatedAt } = nextTimestamps(prev, fingerprint, ctx.nowIso);

  return {
    ...block,
    ...(subBlocks ? { subBlocks } : {}),
    fingerprint,
    createdAt,
    updatedAt,
  };
}

async function computeEntryHistory(
  collectionKeyValue: string,
  entry: Entry,
  ctx: { previous: PreviousState; nowIso: string; rootDir: string; readContent: boolean }
): Promise<Entry> {
  const blocks = await Promise.all(
    entry.blocks.map((blk) =>
      computeBlockHistory(blk, {
        collectionKey: collectionKeyValue,
        entryKey: entry.slug || entry.id,
        previous: ctx.previous,
        nowIso: ctx.nowIso,
        rootDir: ctx.rootDir,
        readContent: ctx.readContent,
      })
    )
  );

  const fingerprint = hashObject({
    slug: entry.slug,
    route: entry.route,
    path: entry.path,
    description: entry.description,
    displayName: entry.displayName,
    isDraft: entry.isDraft,
    isUnlisted: entry.isUnlisted,
    blocks: blocks.map((b) => b.fingerprint),
  });

  const entryFullKey = entryKey(collectionKeyValue, entry);
  const prev = ctx.previous.entries[entryFullKey];
  const { createdAt, updatedAt } = nextTimestamps(prev, fingerprint, ctx.nowIso);

  return {
    ...entry,
    blocks,
    fingerprint,
    ...(entry.createdAt || entry.updatedAt ? { historyDates: { createdAt, updatedAt } } : {}),
    createdAt: entry.createdAt ?? createdAt,
    updatedAt: entry.updatedAt ?? updatedAt,
  };
}

async function computeCollectionHistory(
  collection: Collection,
  ctx: { previous: PreviousState; nowIso: string; rootDir: string; readContent: boolean }
): Promise<Collection> {
  const collectionKeyValue = collectionKey(collection);

  const entries = await Promise.all(
    collection.entries.map((entry) =>
      computeEntryHistory(collectionKeyValue, entry, ctx)
    )
  );

  const fingerprint = hashObject({
    slug: collection.routeSlug ?? collection.slug,
    route: collection.route,
    path: collection.path,
    isUnlisted: collection.isUnlisted,
    description: collection.description,
    displayName: collection.displayName,
    entries: entries.map((ent) => ent.fingerprint),
  });

  const prev = ctx.previous.collections[collectionKeyValue];
  const { createdAt, updatedAt } = nextTimestamps(prev, fingerprint, ctx.nowIso);

  return {
    ...collection,
    entries,
    fingerprint,
    createdAt,
    updatedAt,
  };
}

export async function applyHistory(
  site: Site,
  options: { previous: PreviousState; rootDir: string; readContent: boolean; now?: Date }
): Promise<Site> {
  const nowIso = (options.now ?? new Date()).toISOString();
  const collections = site.collections
    ? await Promise.all(
      site.collections.map((collection) =>
        computeCollectionHistory(collection, {
          previous: options.previous,
          nowIso,
          rootDir: options.rootDir,
          readContent: options.readContent,
        })
      )
    )
    : undefined;
  const rootEntries = site.rootEntries
    ? await Promise.all(
      site.rootEntries.map((entry) =>
        computeEntryHistory(ROOT_ENTRIES_KEY, entry, {
          previous: options.previous,
          nowIso,
          rootDir: options.rootDir,
          readContent: options.readContent,
        })
      )
    )
    : undefined;

  const rootIndex = site.indexes?.root
    ? await computeEntryHistory(ROOT_INDEX_KEY, site.indexes.root, {
      previous: options.previous,
      nowIso,
      rootDir: options.rootDir,
      readContent: options.readContent,
    })
    : undefined;

  const keys = historyKeys(site.collections);
  const collectionIndexes = site.indexes?.collections
    ? Object.fromEntries(
      await Promise.all(
        Object.entries(site.indexes.collections).map(async ([key, entry]) => [
          key,
          await computeEntryHistory(collectionIndexKey(keys.get(key) ?? key), entry, {
            previous: options.previous,
            nowIso,
            rootDir: options.rootDir,
            readContent: options.readContent,
          }),
        ])
      )
    )
    : undefined;

  const orderedIndexCollections = collectionIndexes
    ? Object.keys(collectionIndexes)
      .sort()
      .reduce((acc, key) => {
        acc[key] = collectionIndexes[key]?.fingerprint;
        return acc;
      }, {} as Record<string, string | undefined>)
    : undefined;

  const siteFingerprint = hashObject({
    site: site.site,
    route: site.route,
    rootEntries: rootEntries?.map((ent) => ent.fingerprint),
    collections: collections?.map((col) => col.fingerprint),
    indexes: {
      root: rootIndex?.fingerprint,
      collections: orderedIndexCollections,
    },
  });
  const siteTimestamps = nextTimestamps(options.previous.site, siteFingerprint, nowIso);

  return {
    ...site,
    ...(rootEntries ? { rootEntries } : {}),
    ...(collections ? { collections } : {}),
    ...((rootIndex || collectionIndexes)
      ? {
        indexes: {
          ...(site.indexes ?? {}),
          ...(rootIndex ? { root: rootIndex } : {}),
          ...(collectionIndexes ? { collections: collectionIndexes } : {}),
        },
      }
      : {}),
    fingerprint: siteFingerprint,
    createdAt: siteTimestamps.createdAt,
    updatedAt: siteTimestamps.updatedAt,
  };
}

export const initialState: PreviousState = emptyState;

/** Content changes for the console, excluding generated pages and index folders. */
export function entryChanges(previous: PreviousState, site: Site) {
  // Switching between Test and Build hides drafts without deleting any pages.
  const before = new Set(Object.keys(previous.entries).filter(key =>
    !key.startsWith("__index__") && !previous.entries[key]?.isDraft
  ));
  const current = new Set<string>();
  for (const collection of site.collections ?? []) {
    for (const entry of collection.entries) if (!entry.isDraft) current.add(entryKey(collectionKey(collection), entry));
  }
  for (const entry of site.rootEntries ?? []) if (!entry.isDraft) current.add(entryKey(ROOT_ENTRIES_KEY, entry));
  let added = 0;
  for (const key of current) if (!before.delete(key)) added++;
  return { first: !previous.site, entries: current.size, added, removed: before.size };
}
