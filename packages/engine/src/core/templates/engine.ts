/**
 * Handlebars template setup: registers partials/layouts and compiles the wrapper.
 */

import { readFile, readdir, stat } from "node:fs/promises";
import * as path from "node:path";
import Handlebars from "handlebars";
import { registerDefaultHelpers } from "./helpers";
import type { Logger } from "../../logging/logger";
import { runExtendTemplates } from "../../plugins/runner";
import type { LoadedPlugin, PluginContext } from "../../plugins/types";

/** Marks an error that has already been logged — the CLI catch-all should not re-log it. */
export class WebetteError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WebetteError";
  }
}

type TemplateResolution = {
  templatePath: string; // resolved wrapper path
  templatesRoot: string; // root that provided the wrapper
  render: (context: Record<string, unknown>) => string;
};

export type TemplatesRoots = {
  siteTemplatesRoot: string;
  hasSiteTemplates: boolean;
};

async function pathExists(filePath: string): Promise<boolean> {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
}

async function resolveTemplatePath(
  candidates: string[],
  logger?: Logger
): Promise<{ templatePath: string; templatesRoot: string }> {
  for (const candidate of candidates) {
    if (await pathExists(candidate)) {
      return { templatePath: candidate, templatesRoot: path.dirname(candidate) };
    }
  }
  const tried = candidates.map((c) => path.normalize(c)).join(", ");
  logger?.error("template.notFound", { paths: tried });
  throw new Error(`No template found. Looked for: ${tried}`);
}

export async function resolveTemplatesRoots(options: {
  rootDir: string;
  templatesRoot: string; // value from config (can be relative)
  siteTemplatesRoot?: string; // optional override for site templates root
  logger?: Logger;
}): Promise<TemplatesRoots> {
  const siteRootValue =
    typeof options.siteTemplatesRoot === "string" && options.siteTemplatesRoot.trim()
      ? options.siteTemplatesRoot.trim()
      : options.templatesRoot;
  const siteTemplatesRoot = path.isAbsolute(siteRootValue)
    ? siteRootValue
    : path.join(options.rootDir, siteRootValue);

  const hasSiteTemplates = await pathExists(siteTemplatesRoot);
  if (!hasSiteTemplates) {
    options.logger?.error("template.noTemplatesFolder", { path: siteTemplatesRoot });
    throw new WebetteError(`webette: no templates folder found at ${siteTemplatesRoot}`);
  }

  return { siteTemplatesRoot, hasSiteTemplates };
}

class TemplateError extends Error {
  constructor(readonly file: string, readonly line: number | undefined, cause: unknown) {
    const message = cause instanceof Error ? cause.message : String(cause);
    super(`${file}${line ? ":" + line : ""} · ${message}`, { cause });
  }
}

export function templateLocation(error: unknown) {
  return error instanceof TemplateError ? { template: error.file, line: error.line } : {};
}

// Compilation is lazy. Record the innermost file actually used, even through nested partials.
function compileFile(hb: typeof Handlebars, source: string, file: string): Handlebars.TemplateDelegate {
  const compile = hb.compile(source, { preventIndent: true });
  return (context, options) => {
    try {
      return compile(context, options);
    } catch (error) {
      if (error instanceof TemplateError) throw error;
      const number = (error as { lineNumber?: number } | null)?.lineNumber ??
        Number(/^(?:Parse|Lexical) error on line (\d+)/i.exec(String(error instanceof Error ? error.message : error))?.[1]);
      throw new TemplateError(file, Number.isInteger(number) && number > 0 ? number : undefined, error);
    }
  };
}

async function registerPartials(hb: typeof Handlebars, root: string, templatesRoot: string, logger?: Logger) {
  const partialsDir = path.join(templatesRoot, "partial");

  try {
    const entries = await readdir(partialsDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (path.extname(entry.name).toLowerCase() !== ".hbs") continue;
      const name = path.parse(entry.name).name;
      const partialPath = path.join(partialsDir, entry.name);
      const source = await readFile(partialPath, "utf8");
      hb.registerPartial(name, compileFile(hb, source, path.relative(root, partialPath)));
    }
  } catch (err: any) {
    if (err?.code !== "ENOENT") {
      logger?.warn("template.partialsLoadFailed", {
        partialsDir,
        error: String(err),
      });
    }
  }
}

async function registerLayouts(hb: typeof Handlebars, root: string, templatesRoot: string, logger?: Logger) {
  const layoutsDir = path.join(templatesRoot, "layout");

  try {
    const entries = await readdir(layoutsDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (path.extname(entry.name).toLowerCase() !== ".hbs") continue;
      const name = path.parse(entry.name).name;
      const layoutPath = path.join(layoutsDir, entry.name);
      const source = await readFile(layoutPath, "utf8");
      hb.registerPartial(name, compileFile(hb, source, path.relative(root, layoutPath)));
    }
  } catch (err: any) {
    if (err?.code !== "ENOENT") {
      logger?.warn("template.layoutsLoadFailed", {
        layoutsDir,
        error: String(err),
      });
    }
  }
}

// Compile a Handlebars wrapper from site templates.
export async function createTemplateRenderer(options: {
  rootDir: string;
  defaultWrapperName: string;
  defaultLayoutName: string;
  templatesRoot: string; // from tool config
  siteTemplatesRoot?: string; // optional site templates root
  logger?: Logger;
  plugins?: LoadedPlugin[];
  pluginContext?: PluginContext;
}): Promise<TemplateResolution> {
  const layoutPartialName = path.parse(options.defaultLayoutName).name || options.defaultLayoutName;
  // Helpers and partials can be supplied by a site or an individual plugin.
  const hb = Handlebars.create();
  registerDefaultHelpers(hb, { defaultLayoutName: layoutPartialName });

  const { siteTemplatesRoot } = await resolveTemplatesRoots({
    rootDir: options.rootDir,
    templatesRoot: options.templatesRoot,
    siteTemplatesRoot: options.siteTemplatesRoot,
    logger: options.logger,
  });

  await registerLayouts(hb, options.rootDir, siteTemplatesRoot, options.logger);
  await registerPartials(hb, options.rootDir, siteTemplatesRoot, options.logger);

  if (options.plugins && options.plugins.length && options.pluginContext) {
    await runExtendTemplates(options.plugins, options.pluginContext, hb);
  }

  const wrapperCandidates = [
    path.join(siteTemplatesRoot, options.defaultWrapperName),
  ];

  const { templatePath, templatesRoot } = await resolveTemplatePath(
    wrapperCandidates,
    options.logger
  );
  const templatePathForLog =
    path.relative(options.rootDir, templatePath) || templatePath;
  const templatesRootForLog =
    path.relative(options.rootDir, templatesRoot) || templatesRoot;
  options.logger?.debug("template.resolved", {
    kind: "wrapper",
    templatePath: templatePathForLog,
    templatesRoot: templatesRootForLog,
  });

  const layoutCandidates = [
    path.join(siteTemplatesRoot, options.defaultLayoutName),
  ];
  const layoutResolution = await resolveTemplatePath(layoutCandidates, options.logger);
  const layoutPathForLog =
    path.relative(options.rootDir, layoutResolution.templatePath) ||
    layoutResolution.templatePath;
  const layoutRootForLog =
    path.relative(options.rootDir, layoutResolution.templatesRoot) ||
    layoutResolution.templatesRoot;
  options.logger?.debug("template.resolved", {
    kind: "layout",
    templatePath: layoutPathForLog,
    templatesRoot: layoutRootForLog,
  });

  const templateSource = await readFile(templatePath, "utf8");
  // Handlebars otherwise prefixes every line of a nested <pre> with the partial’s indent.
  const compiled = compileFile(hb, templateSource, templatePathForLog);

  return {
    templatePath,
    templatesRoot,
    render: (context) => compiled(context),
  };
}
