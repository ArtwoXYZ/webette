// The manual uses the same site structure as the folders it explains.
export default {
  site: {
    publicModel: true,
    title: "webette documentation",
    lang: "en",
    url: "https://doc.webette.org",
    author: "Artwo",
    description: "Learn how folders turn into pages, edit a site in the webette app or build a theme, plugin and cartridge.",
    icons: { source: "_templates/assets/images/bebette-pixel-1024.png", themeColor: "#1c1d19" },
  },
  plugins: { dir: "_plugins" },
  templates: {
    root: "_templates",
    assets: { dir: "assets", publicBase: "/assets" },
    default: {
      wrapper: "wrapper/wrapper.hbs",
      layout: "layout/entry.hbs",
      index: "layout/index.hbs",
      notFound: "layout/not-found.hbs",
      accessForbidden: "layout/access-forbidden.hbs",
    },
    custom: { index: { root: "layout/welcome.hbs", collection: { fr: "layout/welcome.hbs" } } },
  },
  markdown: { externalLinks: false },
};
