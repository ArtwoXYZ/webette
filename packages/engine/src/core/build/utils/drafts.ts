/**
 * Draft helpers for the build/serve pipeline.
 *
 * Handles draft filtering and draft-related summaries for logs.
 */

import type { Site, SiteStructureNode } from "../../model";

function withoutDrafts(nodes: SiteStructureNode[]): SiteStructureNode[] {
  return nodes
    .filter(node => node.kind !== "entry" || !node.isDraft)
    .map(node => node.kind === "collection" ? { ...node, children: withoutDrafts(node.children) } : node);
}

export function filterDraftEntries(site: Site, includeDrafts: boolean): Site {
  if (includeDrafts) return site;
  const collections = site.collections
    ? site.collections.map((collection) => {
        const entries = collection.entries.filter((entry) => !entry.isDraft);
        return { ...collection, entries };
      })
    : undefined;
  const rootEntries = site.rootEntries
    ? site.rootEntries.filter((entry) => !entry.isDraft)
    : undefined;

  return {
    ...site,
    ...(site.structure ? { structure: { ...site.structure, children: withoutDrafts(site.structure.children) } } : {}),
    ...(site.indexes?.root?.isDraft ? { indexes: { ...site.indexes, root: undefined } } : {}),
    ...(collections ? { collections } : {}),
    ...(rootEntries ? { rootEntries } : {}),
  };
}

export function countDraftEntries(site: Site): number {
  const collectionDrafts = (site.collections ?? []).reduce(
    (acc, collection) =>
      acc + collection.entries.filter((entry) => entry.isDraft).length,
    0
  );
  const rootDrafts = (site.rootEntries ?? []).filter((entry) => entry.isDraft).length;
  return collectionDrafts + rootDrafts + (site.indexes?.root?.isDraft ? 1 : 0);
}

export function listDraftEntries(site: Site): { collection: string; entry: string; path: string }[] {
  const drafts: { collection: string; entry: string; path: string }[] = [];
  for (const collection of site.collections ?? []) {
    for (const entry of collection.entries) {
      if (!entry.isDraft) continue;
      drafts.push({
        collection: collection.slug || collection.id,
        entry: entry.slug || entry.id,
        path: entry.path,
      });
    }
  }
  for (const entry of site.rootEntries ?? []) {
    if (!entry.isDraft) continue;
    drafts.push({
      collection: "(root)",
      entry: entry.slug || entry.id,
      path: entry.path,
    });
  }
  if (site.indexes?.root?.isDraft) {
    drafts.push({ collection: "(root)", entry: site.indexes.root.slug, path: site.indexes.root.path });
  }
  return drafts;
}
