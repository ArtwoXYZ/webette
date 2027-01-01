// The hub is an ordinary site folder. Run bun run package:hub to update the ZIPs.
export default {
  site: {
    publicModel: true,
    title: "webette hub",
    author: "Artwo",
    lang: "en",
    url: "https://hub.webette.org",
    description: "Choose a site folder to start with or add a plugin to a site you already have.",
    icons: { source: "_templates/assets/images/bebette-pixel-1024.png", themeColor: "#1c1d19" },
  },
  plugins: { dir: "_plugins" },
  templates: {
    root: "_templates",
    assets: { dir: "assets", publicBase: "/assets" },
    default: {
      wrapper: "wrapper/wrapper.hbs",
      layout: "layout/item.hbs",
      index: "layout/catalogue.hbs",
      notFound: "layout/lost.hbs",
      accessForbidden: "layout/lost.hbs",
    },
  },
  markdown: { treatTxtAsMarkdown: false },
}
