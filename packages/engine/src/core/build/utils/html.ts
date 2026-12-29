/**
 * HTML formatting for generated pages.
 *
 * Pretty-prints HTML via rehype when enabled.
 * The unified processor is created once and reused across all pages.
 */

import type { RecentResults } from "../preview-cache";
import type { Root } from "hast";
import { unified, type Plugin, type Processor } from "unified";
import rehypeFormat from "rehype-format";
import rehypeParse from "rehype-parse";
import rehypeStringify from "rehype-stringify";
import type { Logger } from "../../../logging/logger";

let cachedProcessor: Processor | undefined;

function getProcessor(): Processor {
  if (cachedProcessor) return cachedProcessor;

  type ParseOptions = Parameters<typeof rehypeParse>[0];
  type FormatOptions = Parameters<typeof rehypeFormat>[0];
  type StringifyOptions = Parameters<typeof rehypeStringify>[0];

  const parsePlugin = rehypeParse as Plugin<[ParseOptions?], Root, Root>;
  const formatPlugin = rehypeFormat as Plugin<[FormatOptions?], Root, Root>;
  const stringifyPlugin = rehypeStringify as Plugin<[StringifyOptions?], Root, string>;

  cachedProcessor = (unified()
    .data("settings", { fragment: false })
    .use(parsePlugin, { fragment: false })
    .use(formatPlugin, { indent: 2 })
    .use(stringifyPlugin)) as unknown as Processor;

  return cachedProcessor;
}

export async function formatHtml(
  rawHtml: string,
  targetPath: string,
  options: { prettyPrint: boolean; logger: Logger; cache?: RecentResults<string> }
): Promise<string> {
  const { prettyPrint, logger, cache } = options;
  if (!prettyPrint) return rawHtml;

  const previous = cache?.get(rawHtml);
  if (previous !== undefined) return previous;
  try {
    const formatted = String(await getProcessor().process(rawHtml));
    cache?.set(rawHtml, formatted, formatted.length * 2);
    return formatted;
  } catch (err) {
    logger.warn("build.prettyPrintFailed", { path: targetPath, error: String(err) });
    return rawHtml;
  }
}
