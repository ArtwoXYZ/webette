/**
 * Rewrites Markdown internal images (`block:`) to final variant routes and marks inline renders.
 */

import type { Root, Content, Image as MdastImage, Html } from "mdast";
import type { Site, Block, Entry, Collection } from "../model";
import type { Logger } from "../../logging/logger";
import { escapeHtml } from "../../utils/html";
import {
  isRootCollectionName,
  parseInternalReference,
  matchBlock,
  matchCollection,
  matchEntry,
  matchRootEntry,
} from "../targets";
import {
  buildImageHtml,
  normalizeVariantName,
  type ImageBlock,
} from "../templates/image-utils";
import { parseBoolean } from "../../utils/parse";

type ImageOptions = {
  variant?: string;
  alt?: string;
  title?: string;
  class?: string;
  id?: string;
  loading?: string;
  decoding?: string;
  sizes?: string;
  figure?: string;
  caption?: string;
  figureclass?: string;
  figureClass?: string;
};

type MdastNode = Root | Content;
type MdastHtml = Html;
type ParentNode = MdastNode & { children: Content[] };

const markdownClassName = "webt-md";

function appendClassName(value: string | undefined, className: string): string {
  const base = value?.trim();
  if (!base) return className;
  const parts = base.split(/\s+/);
  return parts.includes(className) ? base : `${base} ${className}`;
}

function pickImageOptions(
  options: Record<string, string>,
  altFromNode: string | null | undefined
) {
  const opts = options as ImageOptions;
  const data: Record<string, string> = {};

  for (const [key, value] of Object.entries(options)) {
    if (key.startsWith("data-")) {
      data[key] = value;
    }
  }

  const figureRaw = parseBoolean(opts.figure);

  return {
    variant: normalizeVariantName(opts.variant),
    alt: opts.alt ?? altFromNode ?? undefined,
    title: opts.title,
    className: appendClassName(opts.class, markdownClassName),
    id: opts.id,
    loading: opts.loading as "lazy" | "eager" | "auto" | undefined,
    decoding: opts.decoding as "async" | "sync" | "auto" | undefined,
    sizes: opts.sizes,
    figure: figureRaw,
    caption: opts.caption,
    figureClass: appendClassName(opts.figureClass ?? opts.figureclass, markdownClassName),
    data: Object.keys(data).length ? data : undefined,
  };
}

function buildExternalImageHtml(
  url: string,
  options: ReturnType<typeof pickImageOptions>
): string {
  const attrs: string[] = [];
  attrs.push(`src="${escapeHtml(url)}"`);
  attrs.push(`alt="${escapeHtml(options.alt ?? "")}"`);

  if (options.title) attrs.push(`title="${escapeHtml(options.title)}"`);
  if (options.className) attrs.push(`class="${escapeHtml(options.className)}"`);
  if (options.id) attrs.push(`id="${escapeHtml(options.id)}"`);
  if (options.loading) attrs.push(`loading="${escapeHtml(options.loading)}"`);
  if (options.decoding) attrs.push(`decoding="${escapeHtml(options.decoding)}"`);
  if (options.sizes) attrs.push(`sizes="${escapeHtml(options.sizes)}"`);

  if (options.data) {
    for (const [key, value] of Object.entries(options.data)) {
      if (!key) continue;
      attrs.push(`${escapeHtml(key)}="${escapeHtml(value)}"`);
    }
  }

  const img = `<img ${attrs.join(" ")}>`;

  if (!options.figure) return img;

  const figCaption = options.caption
    ? `<figcaption class="${markdownClassName}">${escapeHtml(options.caption)}</figcaption>`
    : "";
  return `<figure class="${escapeHtml(options.figureClass)}">${img}${figCaption}</figure>`;
}

function isParent(node: MdastNode): node is ParentNode {
  return Array.isArray((node as ParentNode).children);
}

function isImageNode(node: MdastNode): node is MdastImage {
  return node.type === "image";
}

function isImageBlock(block: Block | undefined): block is ImageBlock {
  return block?.type === "image";
}

export function rewriteInternalImages(
  ast: Root,
  site: Site,
  entry: Entry,
  collection: Collection | undefined,
  inlineBlockPaths: Set<string>,
  logger?: Logger
) {
  const transformChild = (node: Content): Content => transformNode(node) as Content;

  const transformNode = (node: MdastNode): MdastNode => {
    if (!node || typeof node !== "object") return node;

    if (isImageNode(node)) {
      const url = node.url;
      const parsed = parseInternalReference(url);
      if (parsed?.target) {
        let targetRoute: string | undefined;
        let blockTarget: Block | undefined;

        if (parsed.target.kind === "collection") {
          const col = matchCollection(site, parsed.target.collectionName);
          targetRoute = col?.route;
        } else if (parsed.target.kind === "entry") {
          const explicitCollection = parsed.target.collectionName;
          const explicitRoot =
            typeof explicitCollection === "string" &&
            isRootCollectionName(explicitCollection);
          const col = explicitCollection
            ? explicitRoot
              ? undefined
              : matchCollection(site, explicitCollection)
            : collection;
          const ent = explicitRoot
            ? matchRootEntry(site, parsed.target.entryName)
            : col
              ? matchEntry(col, parsed.target.entryName)
              : explicitCollection
                ? undefined
                : matchRootEntry(site, parsed.target.entryName);
          targetRoute = ent?.route;
        } else if (parsed.target.kind === "block") {
          const explicitCollection = parsed.target.collectionName;
          const explicitRoot =
            typeof explicitCollection === "string" &&
            isRootCollectionName(explicitCollection);
          const col = explicitCollection
            ? explicitRoot
              ? undefined
              : matchCollection(site, explicitCollection)
            : collection;
          const ent =
            explicitRoot && parsed.target.entryName
              ? matchRootEntry(site, parsed.target.entryName)
              : col && parsed.target.entryName
              ? matchEntry(col, parsed.target.entryName)
              : !explicitCollection && !col && parsed.target.entryName
                ? matchRootEntry(site, parsed.target.entryName)
              : col === collection
                ? entry
                : undefined;
          blockTarget = ent ? matchBlock(ent, parsed.target.blockName) : undefined;
          targetRoute = blockTarget?.route;
        } else if (parsed.target.kind === "url") {
          const imageOptions = pickImageOptions(parsed.options, node.alt);
          const html = buildExternalImageHtml(parsed.target.url, imageOptions);
          return { type: "html", value: html } as MdastHtml;
        }

        if (isImageNode(node) && isImageBlock(blockTarget) && targetRoute) {
          const imageOptions = pickImageOptions(parsed.options, node.alt);
          const html = buildImageHtml(blockTarget, {
            ...imageOptions,
            site,
          });
          if (html) {
            inlineBlockPaths.add(blockTarget.path);
            return { type: "html", value: html } as MdastHtml;
          }
        }

        if (targetRoute) {
          node.url = targetRoute;
          if (isImageBlock(blockTarget)) {
            inlineBlockPaths.add(blockTarget.path);
          }
        } else {
          logger?.warn("markdown.internalImage.unresolved", {
            url,
            entry: entry.path,
          });
        }
      }
    }

    if (isParent(node)) {
      node.children = node.children.map(transformChild);
    }

    return node;
  };

  transformNode(ast);
}
