/** A small RSS 2.0 feed of listed posts. No network calls. */
function xml(value) {
  return String(value ?? "").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

function item(entry, base) {
  const link = xml(new URL(entry.route.replace(/^\/+/, ""), base).href);
  const title = xml(entry.displayName || entry.name);
  return [
    "    <item>",
    `      <title>${title}</title>`,
    `      <link>${link}</link>`,
    `      <guid isPermaLink="true">${link}</guid>`,
    `      <pubDate>${new Date(entry.createdAt).toUTCString()}</pubDate>`,
    ...(entry.description ? [`      <description>${xml(entry.description)}</description>`] : []),
    ...(entry.tags ?? []).map(tag => `      <category>${xml(tag)}</category>`),
    "    </item>",
  ].join("\n");
}

export default {
  pluginId: "rss",

  async onGeneratePages(model, ctx) {
    const { site } = model;
    const { collections, limit = 20, includeRoot = !collections } = ctx.thisPluginConfig ?? {};
    if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw new Error("Choose an RSS limit between 1 and 500.");
    if (collections !== undefined && (!Array.isArray(collections) || !collections.every(slug => typeof slug === "string" && slug))) {
      throw new Error("List collection slugs in pluginConfig.rss.collections.");
    }
    if (typeof includeRoot !== "boolean") throw new Error("Set includeRoot to true or false.");
    const base = URL.canParse(site.url) ? new URL(site.url) : null;
    if (!base || !["http:", "https:"].includes(base.protocol) || base.username || base.password || base.search || base.hash) {
      throw new Error("Set site.url to the public address of your site to generate its RSS feed.");
    }
    if (!base.pathname.endsWith("/")) base.pathname += "/";

    const entries = (model.collections ?? [])
      .filter(c => !c.isUnlisted && (!collections || collections.includes(c.slug)))
      .flatMap(c => c.entries);
    if (includeRoot) entries.push(...(model.rootEntries ?? []));
    const posts = entries.filter(e => e.route && !e.isDraft && !e.isUnlisted && !e.isIndex)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || a.route.localeCompare(b.route, "en"))
      .slice(0, limit);

    await ctx.writeOutput("feed.xml", [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
      '  <channel>',
      `    <title>${xml(site.title)}</title>`,
      `    <link>${xml(base.href)}</link>`,
      `    <description>${xml(site.description || site.title)}</description>`,
      `    <language>${xml(site.lang)}</language>`,
      `    <atom:link href="${xml(new URL("feed.xml", base).href)}" rel="self" type="application/rss+xml"/>`,
      ...posts.map(entry => item(entry, base)),
      '  </channel>',
      '</rss>',
      '',
    ].join("\n"));
  },
};
