/** Give templates the mean colour of an entry's first visible image. */
import { join } from "node:path";
import { stat } from "node:fs/promises";

function firstImage(blocks) {
  for (const block of blocks) {
    if (block.skipRender) continue;
    if (block.type === "image" && block.ext !== ".webt") return block;
    const nested = block.subBlocks && firstImage(block.subBlocks);
    if (nested) return nested;
  }
}

// Keep the sample small even when someone drops in a full-resolution photo.
// Transparent pixels contribute only the part of the colour we can see.
async function mean(sharp, path) {
  const rgba = await sharp(path, { pages: 1 })
    .resize(320, 320, { fit: "inside", withoutEnlargement: true })
    .toColourspace("srgb").ensureAlpha().raw().toBuffer();
  const sums = [0, 0, 0];
  let total = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    const alpha = rgba[i + 3];
    for (let c = 0; c < 3; c++) sums[c] += rgba[i + c] * alpha;
    total += alpha;
  }
  if (total) return "#" + sums.map(sum => Math.round(sum / total).toString(16).padStart(2, "0")).join("");
}

const previews = new Map();

export default {
  pluginId: "image-color",

  async transformEntry(entry, ctx) {
    if (!ctx.readContent) return;
    const image = firstImage(entry.blocks);
    if (!image) return;
    const sharp = await ctx.loadSharp?.();
    if (!sharp) return;

    const path = join(ctx.rootDir, image.path);
    let stamp;
    if (ctx.preview) {
      const file = await stat(path).catch(() => undefined);
      if (!file) return;
      stamp = [file.ino, file.size, file.mtimeMs, file.ctimeMs].join("/");
      const saved = previews.get(path);
      if (saved?.stamp === stamp) {
        entry.imageColor = saved.color;
        return;
      }
    }

    // A missing colour should not prevent publication of an otherwise valid image.
    const color = await mean(sharp, path).catch(() => undefined);
    if (!color) return;
    entry.imageColor = color;
    if (ctx.preview) {
      if (previews.size >= 256) previews.delete(previews.keys().next().value);
      previews.set(path, { stamp, color });
    }
  },
};
