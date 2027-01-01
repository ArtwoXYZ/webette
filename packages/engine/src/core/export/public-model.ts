/** One view of the finished pages for plugins and, when enabled, webette.json.
 * Pick fields explicitly. The working model contains source files, paths and
 * arbitrary data added by the site and its plugins.
 */
import { statSync } from "node:fs";
import { join } from "node:path";
import type { Block, Collection, Entry, Site } from "../model";
import { privateName } from "../build/public";
import type { Passage } from "./passages";

type Media = {
  type: "image" | "audio" | "video";
  name: string;
  route: string;
  thumbnail?: string;
  poster?: string;
};
type PublicBlock = Media | { type: "folder"; name: string; subBlocks: PublicBlock[] };

function mediaRoute(output: string, value: unknown) {
  if (typeof value !== "string" || !/^\/[^/]/.test(value) ||
      value.split("/").some(part => privateName(part) || /[\\:\0]/.test(part))) return;
  // Plugins can pair a cover with a movie. Only expose an address that made it into this render.
  if (statSync(join(output, value), { throwIfNoEntry: false })?.isFile()) return value;
}

function publicBlocks(blocks: Block[], output: string) {
  const result: PublicBlock[] = [];
  for (const block of blocks) {
    if (block.skipRender || typeof block.name !== "string") continue;
    const { type, name, content } = block;
    if (block.subBlocks?.length) {
      const subBlocks = publicBlocks(block.subBlocks, output);
      if (subBlocks.length) result.push({ type: "folder", name, subBlocks });
      continue;
    }
    if (type !== "image" && type !== "video" && type !== "audio") continue;
    const route = mediaRoute(output, block.route);
    if (!route) continue;
    const item: Media = { type, name, route };
    if (type === "image") {
      const small = content?.variants?.find(variant => variant.name === "small");
      const thumbnail = mediaRoute(output, content?.meta?.still) ?? mediaRoute(output, small?.route);
      if (thumbnail && thumbnail !== route) item.thumbnail = thumbnail;
    }
    if (type === "video") {
      const poster = mediaRoute(output, content?.meta?.poster);
      if (poster) item.poster = poster;
    }
    result.push(item);
  }
  return result;
}

function label(item: Entry | Collection) {
  return {
    name: typeof item.displayName === "string" && item.displayName || item.name,
    slug: item.slug,
    ...(typeof item.description === "string" && item.description ? { description: item.description } : {}),
  };
}

// A plugin sorting its results must not change the next plugin's input.
function freeze<T>(value: T): T {
  if (value && typeof value === "object") {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}

export function publicModel(site: Site, pages: Map<string, Passage[]>, output: string, archive: boolean) {
  function contents(item: Entry | undefined, route: string) {
    // A landing page may display another entry, including a draft in Test.
    const passages = item && pages.get(route);
    return {
      blocks: item ? publicBlocks(item.blocks, output) : [],
      ...(passages?.length ? { passages } : {}),
    };
  }

  function index(item: Entry | undefined, route?: string) {
    if (!route || !pages.has(route) || item?.isUnlisted || item?.isDraft) return;
    return { route, ...contents(item, route) };
  }

  function listed(entries: Entry[] = []) {
    return entries.flatMap(entry => {
      const { route, createdAt, updatedAt, historyDates } = entry;
      if (!route || entry.isIndex || entry.isDraft || entry.isUnlisted || !pages.has(route)) return [];
      // A disposable archive has no history. Its packaging time is not a publication date.
      return [{
        ...label(entry), route,
        tags: (entry.tags ?? []).filter(tag => typeof tag === "string"),
        ...(createdAt && (!archive || historyDates && createdAt !== historyDates.createdAt) ? { createdAt } : {}),
        ...(updatedAt && (!archive || historyDates && updatedAt !== historyDates.updatedAt) ? { updatedAt } : {}),
        ...contents(entry, route),
      }];
    });
  }

  const home = index(site.indexes?.root, "/");
  return freeze({
    site: {
      title: typeof site.site.title === "string" ? site.site.title : "",
      lang: typeof site.site.lang === "string" ? site.site.lang : "",
    },
    ...(home ? { index: home } : {}),
    rootEntries: listed(site.rootEntries),
    collections: (site.collections ?? []).filter(c => !c.isUnlisted).map(collection => {
      const page = index(site.indexes?.collections?.[collection.slug], collection.route);
      return {
        ...label(collection),
        ...page,
        entries: listed(collection.entries),
      };
    }),
  });
}

type ReadonlyFields<T> = { readonly [K in keyof T]: ReadonlyFields<T[K]> };
export type PublicModel = ReadonlyFields<ReturnType<typeof publicModel>>;
