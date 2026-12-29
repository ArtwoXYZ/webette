/** Resolve both kinds of internal reference before rendering the final Markdown. */
import type { Root } from "mdast";
import type { Logger } from "../../logging/logger";
import type { Block, Collection, Entry, Site } from "../model";
import { renderMarkdownToHtml } from "../block-types/markdown/processor";
import { SiteModelTransformer } from "../site-model-transformer";
import { rewriteInternalImages } from "./markdown-images";
import { rewriteInternalLinks } from "./markdown-links";

export async function finalizeMarkdown(site: Site, logger: Logger): Promise<Site> {
  const enableExternalLinks = site.config?.markdown?.externalLinks !== false;
  const rewriteEntryBlocks = async (entry: Entry, collection?: Collection): Promise<Entry> => {
    const inlineBlockPaths = new Set<string>();
    const headingIds = new Set<string>();
    let footnotes = 0;
    // A folder block stays on the same page. Its headings share the page's
    // counter, in reading order, independent of how fast each file resolves.
    const renderBlocks = async (group: Block[]) => {
      const blocks: Block[] = [];
      for (const block of group) {
        if (block.subBlocks?.length) {
          blocks.push({ ...block, subBlocks: await renderBlocks(block.subBlocks) });
        } else if (block.type === "markdown" && block.content?.ast) {
          const ast = block.content.ast as Root;
          rewriteInternalLinks(ast, site, entry, collection, logger);
          rewriteInternalImages(ast, site, entry, collection, inlineBlockPaths, logger);
          const notes = ast.children.some(node => node.type === "footnoteDefinition");
          const html = await renderMarkdownToHtml(ast, {
            enableExternalLinks,
            headingIds,
            footnotes: notes ? ++footnotes : 0,
          });
          blocks.push({ ...block, content: { ...block.content, html } });
        } else {
          blocks.push(block);
        }
      }
      return blocks;
    };

    // An image may come before the Markdown that used it. File paths also
    // distinguish an image from one with the same ID in a different entry.
    const markInline = (block: Block): Block => {
      if (block.subBlocks?.length) return { ...block, subBlocks: block.subBlocks.map(markInline) };
      if (!inlineBlockPaths.has(block.path)) return block;
      const meta = { ...block.content?.meta, renderedInline: true };
      return { ...block, content: { ...block.content, meta } };
    };
    const blocks = await renderBlocks(entry.blocks);
    return { ...entry, blocks: inlineBlockPaths.size ? blocks.map(markInline) : blocks };
  };

  const collections = site.collections
    ? await Promise.all(
      site.collections.map(async (collection) => {
        const entries = await Promise.all(
          collection.entries.map((entry) => rewriteEntryBlocks(entry, collection))
        );
        return { ...collection, entries };
      })
    )
    : undefined;
  const rootEntries = site.rootEntries
    ? await Promise.all(site.rootEntries.map((entry) => rewriteEntryBlocks(entry)))
    : undefined;

  const rootIndex = site.indexes?.root ? await rewriteEntryBlocks(site.indexes.root) : undefined;
  const collectionIndexes = site.indexes?.collections
    ? Object.fromEntries(
      await Promise.all(
        Object.entries(site.indexes.collections).map(async ([key, entry]) => {
          const collection = site.collections?.find(
            (col) => (col.slug || col.id) === key
          );
          return [key, await rewriteEntryBlocks(entry, collection)];
        })
      )
    )
    : undefined;

  const update: Partial<Site> = {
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
  };

  return SiteModelTransformer.fromPartialUpdate(site, update).build();
}
