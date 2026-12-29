/**
 * Handlebars `menu` helper to build unified navigation items for templates.
 */

import type Handlebars from "handlebars";
import type { Collection, Entry } from "../model";
import {
  type NavigationItem,
  buildEntryNode,
  buildRootEntryNode,
  buildCollectionForestNodes,
} from "../resolve/resolvers/navigation/builder";
import { applyVisibility, applyLinkFlags, applyState } from "../resolve/resolvers/navigation/filters";
import {
  buildExcludeSet,
  normalizeKey,
  parseBoolean,
  parseList,
  isIncludedCollection,
  isIncludedEntry,
  type CollectionLike,
  type EntryLike,
} from "../../utils/navigation";

type MenuOptions = {
  includeUnlisted?: boolean;
  includeDrafts?: boolean;
  excludeCollections?: string[] | string;
  excludeEntries?: string[] | string;
  hideCollections?: boolean;
  hideEntries?: boolean;
  collectionsLink?: boolean;
  entriesLink?: boolean;
};

function findCurrentCollectionItem(items: NavigationItem[]): NavigationItem | undefined {
  for (const item of items) {
    if (item.kind === "collection" && item.isCurrent) return item;
    if (item.children?.length) {
      const found = findCurrentCollectionItem(item.children);
      if (found) return found;
    }
  }
  return undefined;
}

export function registerMenuHelper(handlebars: typeof Handlebars) {
  if (handlebars.helpers.menu) return;

  // Expose a unified `items[]` contract so templates don't branch on shape.
  handlebars.registerHelper("menu", function (options: any) {
    if (!options || typeof options.fn !== "function") return "";

    const root = options?.data?.root ?? {};
    const model = (root as any).model ?? root;
    const collections: Collection[] = Array.isArray((model as any).collections)
      ? (model as any).collections
      : [];
    const rootEntries: Entry[] = Array.isArray((model as any).rootEntries)
      ? (model as any).rootEntries
      : [];
    const currentCollection = (root as any).collection;
    const currentEntry = (root as any).entry;

    const parsedOptions: MenuOptions = options?.hash ?? {};
    const includeUnlisted = parseBoolean(parsedOptions.includeUnlisted) === true;
    const includeDraftsRaw = parseBoolean(parsedOptions.includeDrafts);
    const hasDrafts =
      collections.some((collection) =>
        (collection.entries ?? []).some((entry) => entry.isDraft)
      ) || rootEntries.some((entry) => entry.isDraft);
    // If drafts exist in the model (serve mode), show them unless explicitly disabled.
    const includeDrafts =
      typeof includeDraftsRaw === "boolean" ? includeDraftsRaw : hasDrafts;
    const hideCollections = parseBoolean(parsedOptions.hideCollections) === true;
    const hideEntries = parseBoolean(parsedOptions.hideEntries) === true;
    const collectionsLink = parseBoolean(parsedOptions.collectionsLink);
    const entriesLink = parseBoolean(parsedOptions.entriesLink);

    const excludeCollections = buildExcludeSet(parseList(parsedOptions.excludeCollections));
    const excludeEntries = buildExcludeSet(parseList(parsedOptions.excludeEntries));

    const isIncludedCollectionItem = (collection: CollectionLike) =>
      isIncludedCollection(collection, includeUnlisted, excludeCollections);
    const isIncludedEntryItem = (entry: EntryLike, collection?: CollectionLike) =>
      isIncludedEntry(entry, collection, includeUnlisted, includeDrafts, excludeEntries);

    const tree = [
      ...rootEntries.map(buildRootEntryNode),
      ...buildCollectionForestNodes(collections, collection =>
        (collection.entries ?? []).map(entry => buildEntryNode(collection, entry))
      ),
    ];
    const flags = { hideCollections, hideEntries, collectionsLink, entriesLink };
    let items = applyVisibility(tree, {
      options: flags,
      shouldIncludeCollection: isIncludedCollectionItem,
      shouldIncludeEntry: isIncludedEntryItem,
    });
    if (collectionsLink === false || entriesLink === false) {
      items = applyLinkFlags(items, flags);
    }

    items = applyState(items, {
      currentCollectionKey: normalizeKey(currentCollection?.slug || currentCollection?.id || ""),
      currentEntryRoute: currentEntry?.route,
    });

    const currentCollectionItem = findCurrentCollectionItem(items);

    // Provide current context so layouts can render collection indexes without extra lookups.
    return options.fn({
      items,
      ...(currentCollectionItem ? { currentCollectionItem } : {}),
      collection: currentCollection,
      entry: currentEntry,
      current: { collection: currentCollection, entry: currentEntry },
    });
  });
}
