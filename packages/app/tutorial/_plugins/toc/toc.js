/** Read actual heading IDs after webette has resolved the whole page. */
import { join } from "node:path";

function headings(blocks, min, max) {
  const items = [];
  const parents = [];
  let heading;
  const reader = new HTMLRewriter().on("h1[id],h2[id],h3[id],h4[id],h5[id],h6[id]", {
    element(element) {
      const level = Number(element.tagName[1]);
      if (level < min || level > max || element.hasAttribute("data-footnote-backref")) return;
      heading = { level, id: element.getAttribute("id"), text: "", children: [] };
      element.onEndTag(() => {
        while (parents.length && parents.at(-1).level >= level) parents.pop();
        if (heading.text.trim()) {
          (parents.at(-1)?.children ?? items).push(heading);
          parents.push(heading);
        }
        heading = undefined;
      });
    },
    text(chunk) {
      if (heading) heading.text += chunk.text;
    },
  });
  const visit = block => {
    if (block.skipRender) return;
    if (block.type === "markdown" && block.content?.html) reader.transform(block.content.html);
    block.subBlocks?.forEach(visit);
  };
  blocks.forEach(visit);
  return items;
}

export default {
  pluginId: "toc",
  async transformEntry(entry, ctx) {
    if (ctx.thisPluginConfig?.forAllEntries ||
        await Bun.file(join(ctx.rootDir, entry.path, "toc.webt")).exists()) {
      return { ...entry, hasToc: true };
    }
  },
  async extendTemplates(hb, ctx) {
    const { minLevel = 2, maxLevel = 4, loadStyle = true } = ctx.thisPluginConfig ?? {};
    const partial = await Bun.file(join(import.meta.dir, "partials/toc.hbs")).text();
    const css = loadStyle ? await Bun.file(join(import.meta.dir, "css/toc.css")).text() : "";
    hb.registerPartial("toc", partial);
    hb.registerHelper("tocStyle", () => css ? new hb.SafeString("<style>" + css + "</style>") : "");
    hb.registerHelper("tocItems", blocks => headings(blocks, minLevel, maxLevel));
    // HTMLRewriter returns encoded text nodes. Retain their entities and exclude markup.
    hb.registerHelper("tocLabel", text => new hb.SafeString(text.replaceAll("<", "&lt;").replaceAll(">", "&gt;")));
  },
};
