/** Compter les mots du texte en laissant de côté le balisage et les adresses des liens. */
const words = new Intl.Segmenter("fr", { granularity: "word" });

function count(node) {
  if (!node) return 0;
  if (node.type === "text") {
    let n = 0;
    for (const part of words.segment(node.value)) if (part.isWordLike) n++;
    return n;
  }
  return (node.children ?? []).reduce((n, child) => n + count(child), 0);
}

export default {
  pluginId: "word-count",
  transformEntry(entry) {
    if (entry.route !== "/ma-page/") return;
    const wordCount = entry.blocks.reduce((n, block) => n + count(block.content?.ast), 0);
    return { ...entry, wordCount };
  },
};
