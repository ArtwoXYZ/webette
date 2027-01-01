/**
 * Plugin API types.
 */

import type { SitemapUrl } from "../core/sitemap";
import type { PublicModel } from "../core/export/public-model";
import type { Logger } from "../logging/logger";
import type { Site, Collection, Entry, Block } from "../core/model";
import Handlebars from "handlebars";
import type { WebetteEnv } from "../config/env";
import type { TagFilterOptions } from "../core/tag-filter";
import type { SharpModule } from "../core/block-types/image/sharp-loader";

/**
 * Function signature exposed to plugins via `onGeneratePages`.
 *
 * - `route` — root-relative URL (e.g. `/my-plugin/`), converted to a FS path under outputDir.
 * - `layoutName` — Handlebars partial name for the layout (e.g. `'entry'`, `'welcome'`).
 * - `context` — extra data merged on top of `renderBaseContext`; `layoutName` always wins.
 *
 * Returns `true` if the file was written (content changed), `false` otherwise.
 */
export type RenderPage = (opts: {
  route: string
  layoutName: string
  context?: Record<string, unknown>
}) => Promise<boolean>

export type PluginContext = {
  rootDir: string;
  env: WebetteEnv;
  logger: Logger;
  readContent: boolean;
  /** Working folders for this render. The JSON is ready when templates are extended. */
  exportDir: string;
  outputDir: string;
  preview: boolean;
  modelOnly: boolean;
  /** Reuse the image library shipped with the console, if available. */
  loadSharp: () => Promise<SharpModule | null>;
  /** Add a new file to this build, with a path relative to the output folder. */
  writeOutput: (relativePath: string, content: string | Uint8Array) => Promise<void>;
  pluginId: string;
  /** Check that a file or directory written directly exists in this render. */
  addExpectedOutput: (relativePath: string) => void;
  addExpectedDir: (relativeDir: string) => void;
  /**
   * Declare a top-level route segment as reserved.
   * Any entry or collection with a matching slug will be auto-renamed with a warning.
   * Must be called in `onInit`, `onScan`, or `onResolved` — calling it in `onGeneratePages`
   * is too late and will emit a warning.
   */
  addReservedRoute: (segment: string) => void;
  webetteConfig?: Record<string, unknown>; // Full webette.config.ts (all sections, raw)
  siteConfig?: Record<string, unknown>; // The "site" section of webette.config.ts
  pluginConfig?: Record<string, unknown>; // The "pluginConfig" section (map pluginId → config)
  thisPluginConfig?: Record<string, unknown>; // Config of this specific plugin
  tags: {
    filter: (entries: Entry[], options: TagFilterOptions) => Entry[];
    collect: (collections: Collection[], rootEntries?: Entry[]) => Entry[];
    collectAllTags: (entries: Entry[]) => string[];
    normalizeTags: (input: string | string[]) => string[];
  };
};

type LocalState = { readState: () => Promise<unknown> };
export type PublishedContext = Pick<PluginContext, "pluginId" | "rootDir" | "logger" | "thisPluginConfig"> & LocalState & {
  /** Final folders, after the pages and the model have both been installed. */
  outputDir: string;
  exportDir: string;
  sitemap: readonly SitemapUrl[];
  publicModel: PublicModel;
  saveState: (value: unknown) => Promise<void>;
};

export interface Plugin {
  // Optional identifier; if missing we derive one from the filename
  pluginId?: string;
  // Called after env/site load, before scanning
  onInit?: (ctx: PluginContext) => Promise<void> | void;
  // Called after scan/routes, before content resolution
  onScan?: (site: Site, ctx: PluginContext) => Promise<Site | void> | Site | void;
  // Called after content resolution, before timestamps/export
  onResolved?: (site: Site, ctx: PluginContext) => Promise<Site | void> | Site | void;
  // Per-block mutation after resolution (subBlocks handled recursively)
  transformBlock?: (block: Block, ctx: PluginContext & { entry: Entry; collection: Collection }) => Promise<Block | void> | Block | void;
  // Per-entry mutation after blocks
  transformEntry?: (entry: Entry, ctx: PluginContext & { collection: Collection }) => Promise<Entry | void> | Entry | void;
  // Template extensions (helpers/partials/layouts)
  extendTemplates?: (hb: typeof Handlebars, ctx: PluginContext & LocalState) => Promise<void> | void;
  // Once the build is on disk. Never called on a preview, a model export or a failed render.
  onBuilt?: (site: Site, ctx: PublishedContext) => Promise<void> | void;
  // Called after tag pages, before sitemap. Use ctx.renderPage to generate static pages.
  onGeneratePages?: (site: Site, ctx: PluginContext & { renderPage: RenderPage; publicModel: PublicModel }) => Promise<void> | void;
}

export type LoadedPlugin = Plugin & {
  pluginId: string;
  metadata?: {
    name?: string;
    author?: string;
    license?: string;
    version?: string;
    folder?: string;
  };
};
