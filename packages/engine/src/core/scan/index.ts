/**
 * Filesystem scan orchestration.
 * The recursive structure (`site.structure`) is the source of truth; flat views are derived.
 */

import * as path from "node:path";
import { getEnv } from "../../config/env";
import { resolveRoutes } from "../routes";
import type {
  Site,
} from "../model";
import { SiteModelTransformer } from "../site-model-transformer";
import type { Logger } from "../../logging/logger";

import { resolveTemplatesConfig } from "../templates/config";
import { buildStructureRoot, buildFlatRawViews } from "./derived-views";
import { buildConfigIndex, enrichFolders, enrichEntries } from "./enrich";
import { listRootIndexRaw, listStructureRootRaw } from "./raw-scan";
import { isIndexFolderName, normalizeIndexFolderName } from "./utils";

export async function scanSite(site: Site, logger?: Logger): Promise<Site> {
  const { env: toolEnv } = await getEnv();
  const siteTreatTxtAsMarkdown = site?.config?.markdown?.treatTxtAsMarkdown;
  // Site can opt out of the default ".txt as markdown" behavior; default is true.
  const treatTxtAsMarkdown =
    typeof siteTreatTxtAsMarkdown === "boolean" ? siteTreatTxtAsMarkdown : true;

  const { siteTemplatesRoot } = resolveTemplatesConfig(
    toolEnv.templates,
    site.config?.templates
  );
  const resolvedSiteTemplatesRoot = siteTemplatesRoot ?? toolEnv.templates.root;
  const indexFolderName = normalizeIndexFolderName(
    (site.site as Record<string, unknown> | undefined)?.indexFolderName
  );

  // Reserve the entire top-level directory when an output or log folder is nested.
  const outputDirName = toolEnv.build.outputDirName.split(/[\\/]/)[0]!;
  const loggingDirName = toolEnv.logging.dirName.split(/[\\/]/)[0]!;
  const templatePath = path.relative(site.rootDir, path.resolve(site.rootDir, resolvedSiteTemplatesRoot));
  const templateRoot = templatePath.split(path.sep)[0]!;
  const rootIndexRaw = await listRootIndexRaw(
    site.rootDir,
    templateRoot,
    outputDirName,
    loggingDirName,
    indexFolderName,
    { treatTxtAsMarkdown },
    logger
  );

  const structureRootRaw = await listStructureRootRaw({
    rootDir: site.rootDir,
    siteTemplatesRoot: templateRoot,
    outputDirName,
    loggingDirName,
    indexFolderName,
    treatTxtAsMarkdown,
    logger,
  });
  const structure = buildStructureRoot({
    children: structureRootRaw.children,
    ignoredFolders: structureRootRaw.ignoredFolders,
  });

  // The recursive structure is the source of truth; `collections`/`rootEntries`
  // remain derived flat views for consumers that still expect them.
  const { collections: rawCollections, rootEntries: rawRootEntries } =
    await buildFlatRawViews({
      rootDir: site.rootDir,
      rootNodes: structureRootRaw.children,
    });

  const configIndex = buildConfigIndex(site);
  const folders = enrichFolders(rawCollections, rawRootEntries, configIndex);
  const collections = folders.collections.map((collection) => {
    const entries = collection.entries.map((entry) => ({
      ...entry,
      ...(isIndexFolderName(entry.rawName, indexFolderName) ? { isIndex: true } : {}),
    }));
    return { ...collection, entries };
  });
  const rootEntries = folders.rootEntries.map((entry) => ({
    ...entry,
    ...(isIndexFolderName(entry.rawName, indexFolderName) ? { isIndex: true } : {}),
  }));

  const rootIndexEntry = (() => {
    if (!rootIndexRaw) return undefined;
    const [enriched] = enrichEntries([rootIndexRaw]);
    if (!enriched) return undefined;
    return { ...enriched, isIndex: true };
  })();

  const scannedSite = SiteModelTransformer.fromPartialUpdate(site, {
    structure,
    ...(rootEntries.length ? { rootEntries } : {}),
    collections,
    ...(rootIndexEntry ? { indexes: { root: rootIndexEntry } } : {}),
  }).build();

  return resolveRoutes(scannedSite);
}
