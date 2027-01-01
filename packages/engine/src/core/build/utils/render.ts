/**
 * HTML rendering stage.
 *
 * Renders entry pages, optional indexes, and a static `404.html`.
 */

import * as path from "node:path";
import { existsSync } from "node:fs";
import { ReportedError, type Logger } from "../../../logging/logger";
import { t } from "../../../logging/i18n";
import { resolveLocale, type WebetteEnv } from "../../../config/env";
import type { Collection, Entry, Site, Block } from "../../model";
import { parseTemplateName } from "../types";
import { resolveTemplatesRoots } from "../../templates/engine";
import { createTemplateFileResolver } from "../../templates/resolve-file";
import { findPrevNextEntry } from "./prev-next";
import { DEFAULT_PAGE_FILENAME, renderToFile, type TemplateRenderer } from "./render-to-file";
import { normalizeRouteSlashes } from "../../../utils/path";
import { publicPassages, type Passage } from "../../export/passages";
import { collectSiteTags, tagSlugs } from "../../tag-filter";

// A marked passage can include a list of neighbours, even on an entry page.
// Keep the preview intact and reuse one filtered set of links for shared text.
function listedNavigation(site: Site) {
  const listed = (item: Entry) => !item.isDraft && !item.isUnlisted;
  const hidden = (entry: Entry) => !listed(entry);
  const indexes = Object.entries(site.indexes?.collections ?? {});
  if (!site.rootEntries?.some(hidden) &&
      !(site.indexes?.root && hidden(site.indexes.root)) && !indexes.some(([, entry]) => hidden(entry)) &&
      !site.collections?.some(c => c.isUnlisted || c.entries.some(hidden))) return;
  const collections = (site.collections ?? []).filter(c => !c.isUnlisted)
    .map(c => ({ ...c, entries: c.entries.filter(listed) }));
  const rootEntries = site.rootEntries?.filter(listed);
  const bySlug = new Map(collections.map(c => [c.slug, c]));
  const model = {
    ...site, collections, rootEntries, structure: undefined,
    indexes: {
      root: site.indexes?.root && listed(site.indexes.root) ? site.indexes.root : undefined,
      collections: Object.fromEntries(indexes.filter(([slug, entry]) => bySlug.has(slug) && listed(entry))),
    },
  };
  const tags = tagSlugs(collectSiteTags(collections, rootEntries));
  return (context: Record<string, unknown>, entry: Entry) => {
    const source = context.collection as Collection | undefined;
    const collection = source && bySlug.get(source.slug);
    const neighbours = !entry.isIndex && (context.prevEntry || context.nextEntry)
      ? findPrevNextEntry({ site: model, entry, renderCollection: collection, includeDrafts: false }) : {};
    return {
      ...context, model, collections, collection, tagSlugs: tags,
      entries: context.entries && collection?.entries,
      rootEntries: context.rootEntries && rootEntries,
      prevEntry: neighbours.prevEntry, nextEntry: neighbours.nextEntry,
    };
  };
}

export async function renderSite(options: {
  rootDir: string;
  outputDir: string;
  env: WebetteEnv;
  site: Site;
  templatesDefault: WebetteEnv["templates"]["default"];
  templatesCustom?: {
    index?: {
      root?: string;
      collections?: string;
      collection?: Record<string, string>;
    };
    entry?: Record<string, string>;
  };
  siteTemplatesRoot?: string;
  includeDrafts: boolean;
  generateIndex: boolean;
  collectPublicModel: boolean;
  layoutPartialName: string;
  accessForbiddenLayoutName: string;
  notFoundLayoutName: string;
  writeIfChanged: (targetPath: string, content: string) => Promise<boolean>;
  formatHtml: (rawHtml: string, targetPath: string) => Promise<string>;
  templateRenderer: TemplateRenderer;
  renderBaseContext: Record<string, unknown>;
  logger: Logger;
}) {
  const {
    rootDir,
    outputDir,
    env,
    site,
    templatesDefault,
    templatesCustom,
    siteTemplatesRoot,
    includeDrafts,
    generateIndex,
    layoutPartialName,
    accessForbiddenLayoutName,
    notFoundLayoutName,
    writeIfChanged,
    formatHtml,
    templateRenderer,
    renderBaseContext,
    logger,
  } = options;

  let renderedPages = 0;
  const pages = options.collectPublicModel ? new Map<string, Passage[]>() : undefined;
  const forSharing = pages && listedNavigation(site);

  // Every build starts in an empty staging directory. A second page here
  // would replace an earlier page or asset, e.g. after a custom route.
  const writeRenderedPage = (
    context: Record<string, unknown>,
    targetDir: string,
    fileName = DEFAULT_PAGE_FILENAME,
  ) => {
    if (existsSync(path.join(targetDir, fileName))) {
      const relative = path.relative(outputDir, targetDir).split(path.sep).join("/");
      const route = relative ? `/${relative}/` : "/";
      const source = (context.entry as Entry | undefined)?.path ??
        (context.collection as Collection | undefined)?.path ?? "index";
      const params = { route, source };
      logger.error("build.duplicateRoute", params);
      throw new ReportedError(t(resolveLocale(env), "build.duplicateRoute", params), {
        kind: "duplicateRoute", ...params,
      });
    }
    const entry = context.entry as Entry | undefined;
    return renderToFile({
      templateRenderer, context, targetDir, fileName, writeIfChanged,
      formatHtml(html, filePath) {
        // Capture the theme's text before formatting, without reading the page back.
        if (pages && fileName === DEFAULT_PAGE_FILENAME && entry?.route && !entry.isDraft && !entry.isUnlisted) {
          let passages: Passage[] = [];
          if (entry.blocks && html.includes("data-webette-text")) {
            const source = forSharing ? templateRenderer.render(forSharing(context, entry)) : html;
            passages = publicPassages(source);
          }
          pages.set(entry.route, passages);
        }
        return formatHtml(html, filePath);
      },
    });
  };

  const layoutNameFor = parseTemplateName;

  const filterRenderableBlocks = (blocks: Block[]): Block[] =>
    blocks
      .filter((b) => !b.skipRender)
      .map((b) => ({
        ...b,
        ...(b.subBlocks ? { subBlocks: filterRenderableBlocks(b.subBlocks) } : {}),
      }));

  const entryLayoutOverrides =
    templatesCustom?.entry && Object.keys(templatesCustom.entry).length
      ? templatesCustom.entry
      : undefined;

  const templatesRootsForLayouts = await resolveTemplatesRoots({
    rootDir,
    templatesRoot: env.templates.root,
    siteTemplatesRoot,
    logger,
  });
  const fileResolver = createTemplateFileResolver({
    rootDir,
    templatesRoots: templatesRootsForLayouts,
    logger,
  });

  const loggedEntryLayouts = new Set<string>();
  const warnedEntryLayouts = new Set<string>();

  const pickEntryLayoutName = async (
    entry: Entry,
    collection: Collection | undefined
  ): Promise<string> => {
    if (!entryLayoutOverrides || !collection) return layoutPartialName;

    const key = `${collection.slug || collection.id}/${entry.slug || entry.id}`;
    const overridePath = entryLayoutOverrides[key];
    if (!overridePath) return layoutPartialName;

    const resolved = await fileResolver.resolve(overridePath);
    if (resolved) {
      if (!loggedEntryLayouts.has(overridePath)) {
        loggedEntryLayouts.add(overridePath);
        await fileResolver.logResolved({
          kind: "entry.layout",
          relPath: overridePath,
          extra: { key },
        });
      }
      return layoutNameFor(overridePath);
    }

    if (!warnedEntryLayouts.has(overridePath)) {
      warnedEntryLayouts.add(overridePath);
      logger.warn("template.notFound", { paths: fileResolver.triedPaths(overridePath).join(", ") });
    }

    return layoutPartialName;
  };

  const renderEntryTo = async (
    entry: Entry,
    collection: Collection | undefined,
    targetDir: string
  ): Promise<boolean> => {
    const renderableBlocks = filterRenderableBlocks(entry.blocks);
    const layoutName = await pickEntryLayoutName(entry, collection);
    const { prevEntry, nextEntry } = findPrevNextEntry({
      site,
      entry,
      renderCollection: collection,
      includeDrafts,
    });
    const context = {
      ...renderBaseContext,
      layoutName,
      ...(collection ? { collection } : {}),
      entry,
      blocks: renderableBlocks,
      ...(entry.isUnlisted ? { tagPagesEnabled: false } : {}),
      ...(prevEntry ? { prevEntry } : {}),
      ...(nextEntry ? { nextEntry } : {}),
    };

    return writeRenderedPage(context, targetDir);
  };

  for (const entry of site.rootEntries ?? []) {
    if (!includeDrafts && entry.isDraft) continue;
    if (entry.isIndex) continue;

    const entryRouteRelative = entry.route
      ? normalizeRouteSlashes(entry.route)
      : (entry.slug || entry.id);
    const entryOutputDir = path.join(outputDir, entryRouteRelative);

    const wrote = await renderEntryTo(entry, undefined, entryOutputDir);
    if (wrote) renderedPages += 1;
  }

  for (const collection of site.collections ?? []) {
    for (const entry of collection.entries) {
      if (!includeDrafts && entry.isDraft) continue;
      if (entry.isIndex) continue;

      const entryRouteRelative = entry.route
        ? normalizeRouteSlashes(entry.route)
        : path.join(collection.slug || collection.id, entry.slug || entry.id);
      const entryOutputDir = path.join(outputDir, entryRouteRelative);

      const wrote = await renderEntryTo(entry, collection, entryOutputDir);
      if (wrote) renderedPages += 1;
    }
  }

  if (generateIndex) {
    const pickIndexLayout = async (kind: string, candidates: string[]): Promise<string> => {
      const triedPaths: string[] = [];
      for (const candidate of candidates) {
        if (!candidate) continue;
        triedPaths.push(...fileResolver.triedPaths(candidate));
        const resolved = await fileResolver.logResolved({ kind, relPath: candidate });
        if (resolved) return layoutNameFor(candidate);
      }
      if (triedPaths.length) {
        logger.warn("template.notFound", { paths: triedPaths.join(", ") });
      }
      return layoutNameFor(templatesDefault.index);
    };

    const customIndex = templatesCustom?.index;

    const rootIndexLayoutName = await pickIndexLayout("index.root", [
      customIndex?.root ?? "",
      templatesDefault.index,
    ]);

    const visibleCollections = (site.collections ?? [])
      .filter((collection) => !collection.isUnlisted)
      .map((collection) => ({
        ...collection,
        entries: collection.entries.filter((entry) => !entry.isUnlisted),
      }));

    const rootIndexEntry = site.indexes?.root;
    const rootContext = {
      ...renderBaseContext,
      layoutName: rootIndexLayoutName,
      entry: rootIndexEntry ? { ...rootIndexEntry, route: "/" } : { name: "Index", route: "/" },
      ...(rootIndexEntry ? { blocks: filterRenderableBlocks(rootIndexEntry.blocks) } : {}),
      ...(site.rootEntries
        ? {
            rootEntries: site.rootEntries.filter(
              (entry) => !entry.isUnlisted && (includeDrafts || !entry.isDraft)
            ),
          }
        : {}),
      collections: visibleCollections,
    };
    if (await writeRenderedPage(rootContext, outputDir)) renderedPages += 1;

    for (const collection of site.collections ?? []) {
      if (collection.isUnlisted) {
        const routeRelative = collection.route
          ? normalizeRouteSlashes(collection.route)
          : collection.slug || collection.id;
        const collectionIndexDir = routeRelative ? path.join(outputDir, routeRelative) : outputDir;

        const forbiddenContext = {
          ...renderBaseContext,
          layoutName: accessForbiddenLayoutName,
          entry: {
            name: "Access forbidden",
            route: collection.route ?? `/${collection.slug || collection.id}`,
          },
          collection,
        };
        await writeRenderedPage(forbiddenContext, collectionIndexDir);
        continue;
      }

      const visibleEntries = collection.entries.filter((entry) => !entry.isUnlisted);
      const collectionForIndex = { ...collection, entries: visibleEntries };

      const indexEntries = site.indexes?.collections ?? {};
      const indexEntry = indexEntries[collection.slug || collection.id];

      const collectionIndexLayoutName = await pickIndexLayout(
        `index.collection.${collection.slug || collection.id}`,
        [
          customIndex?.collection?.[collection.slug || collection.id] ?? "",
          customIndex?.collections ?? "",
          templatesDefault.index,
        ]
      );
      const routeRelative = collection.route
        ? normalizeRouteSlashes(collection.route)
        : collection.slug || collection.id;
      const collectionIndexDir = routeRelative ? path.join(outputDir, routeRelative) : outputDir;

      const ctx = {
        ...renderBaseContext,
        layoutName: collectionIndexLayoutName,
        collections: visibleCollections,
        entry: indexEntry
          ? { ...indexEntry, route: collection.route ?? `/${collection.slug || collection.id}/` }
          : { name: collection.name, route: collection.route },
        collection: collectionForIndex,
        entries: visibleEntries,
        ...(indexEntry ? { blocks: filterRenderableBlocks(indexEntry.blocks) } : {}),
      };
      if (await writeRenderedPage(ctx, collectionIndexDir)) renderedPages += 1;
    }
  }

  // Static 404 (always)
  {
    const notFoundContext = {
      ...renderBaseContext,
      layoutName: notFoundLayoutName,
      entry: { name: "Not found", route: "/404" },
    };
    await writeRenderedPage(notFoundContext, outputDir, "404.html");
  }

  return { renderedPages, pages };
}
