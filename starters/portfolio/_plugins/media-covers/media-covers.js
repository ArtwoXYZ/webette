/** Use a matching picture for a video, and a still frame for paused animations. */
import { join, parse } from "node:path";

// Choose from the same visible works as the gallery, including grouped media.
function thumbnail(blocks) {
  for (const block of blocks) {
    if (block.skipRender) continue;
    if (block.type === "video" && block.route) {
      const poster = block.content?.meta?.poster;
      return poster ? { image: poster } : { video: block.route };
    }
    if (block.type === "image" && block.route) {
      const small = block.content?.variants?.find(v => v.name === "small");
      return { image: block.content?.meta?.still || small?.route || block.route };
    }
    const nested = block.subBlocks && thumbnail(block.subBlocks);
    if (nested) return nested;
  }
}

function pair(blocks) {
  const covers = new Map();
  for (const block of blocks) {
    if (block.skipRender) continue;
    if (block.subBlocks) pair(block.subBlocks);
    if (block.type === "image" && block.route) covers.set(parse(block.rawName).name, block);
  }
  for (const block of blocks) {
    // Keep remote video offline until the visitor chooses its local cover.
    if (!block.skipRender && block.rawName.endsWith(".vimeo.txt") && block.content?.raw) {
      const cover = covers.get(block.rawName.slice(0, -".vimeo.txt".length));
      const id = /^https:\/\/vimeo\.com\/(\d{1,15})\/?$/.exec(block.content.raw.trim())?.[1];
      if (id && cover?.content?.meta) {
        cover.content.meta.vimeo = id;
        block.skipRender = true;
      }
    }
    if (block.type !== "video" || block.skipRender || !block.content?.meta) continue;
    const cover = covers.get(parse(block.rawName).name);
    if (!cover?.content?.meta) continue;
    const { width, height } = cover.content.meta;
    Object.assign(block.content.meta, { poster: cover.content.meta.still || cover.route, width, height });
    cover.skipRender = true;
  }
}

export default {
  pluginId: "media-covers",

  async transformBlock(block, ctx) {
    if (ctx.modelOnly || block.skipRender || block.type !== "image" || !block.content?.meta ||
        !/\.(gif|webp|avif|apng|png)$/i.test(block.rawName)) return;

    const sharp = await ctx.loadSharp?.();
    if (!sharp) return;
    const input = join(ctx.rootDir, block.path);
    const info = await sharp(input).metadata().catch(() => undefined);
    if (!info || (info.pages ?? 1) < 2) return;

    // An undersized variant can point back to the original animation.
    const still = block.content.variants?.find(v => v.name === "small" && !v.aliasOf);
    if (still) block.content.meta.still = still.route;
    else {
      const file = "assets/stills/" + Bun.hash(block.path).toString(36) + ".webp";
      await ctx.writeOutput(file, await sharp(input, { pages: 1 }).webp().toBuffer());
      block.content.meta.still = "/" + file;
    }
  },

  transformEntry(entry) {
    pair(entry.blocks);
    entry.thumbnail = thumbnail(entry.blocks);
  },
};
