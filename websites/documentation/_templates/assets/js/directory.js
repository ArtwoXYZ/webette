// Public addresses stay stable when a topic moves in the manual.
const contents = [
  {
    path: "concept", en: "No code", fr: "Sans code",
    groups: [
      { course: true, pages: ["start", "everything-is-a-folder", "write-a-first-post", "build-and-test", "publish-a-folder"] },
    ],
  },
  {
    path: "developers", en: "Developers", fr: "Développement",
    groups: [
      { course: true, pages: ["first-site", "the-webette-model", "templates", "plugin", "cartridge"] },
    ],
  },
  {
    path: "features", en: "Content", fr: "Contenu",
    groups: [
      { en: "Folders and entries", fr: "Dossiers et entrées",
        pages: ["site-folders", "names-and-descriptions", "tags-and-dates", "draft-ignore-and-unlisted"] },
      { en: "Text and media", fr: "Texte et médias",
        pages: ["augmented-markdown", "images", "audio-and-video", "reuse-a-block"] },
      { en: "Navigation", fr: "Navigation",
        pages: ["navigation-and-indexes", "make-a-reading-list"] },
    ],
  },
  {
    path: "cookbook", en: "App", fr: "Application",
    groups: [
      { en: "Console", fr: "Console",
        pages: ["console", "site-settings", "open-from-git"] },
      { en: "Build and publish", fr: "Génération et mise en ligne",
        pages: ["publishing", "sitemap-and-server-settings", "troubleshooting"] },
      { en: "Cartridges", fr: "Cartouches",
        pages: ["learn-more", "customize-a-portfolio", "write-a-visual-novel"] },
    ],
  },
  {
    path: "themes", en: "Themes", fr: "Thèmes",
    groups: [
      { en: "Handlebars", fr: "Handlebars",
        pages: ["handlebars", "template-context", "template-helpers"] },
      { en: "Theme files", fr: "Fichiers du thème",
        pages: ["templates-and-layouts", "theme-assets", "change-the-home-page"] },
      { en: "Rendering content", fr: "Affichage du contenu",
        pages: ["media-in-templates", "collection-assets", "tags-in-templates", "search-articles"] },
    ],
  },
  {
    path: "plugins", en: "Plugins", fr: "Plugins",
    groups: [
      { en: "Installation and options", fr: "Installation et réglages",
        pages: ["plugins", "plugin-settings", "offer-an-rss-feed"] },
      { en: "Plugin API", fr: "API des plugins", pages: ["write-a-plugin"] },
    ],
  },
  {
    path: "reference", en: "Reference", fr: "Référence",
    groups: [
      { pages: ["glossary"] },
      { en: "Names and file formats", fr: "Noms et formats de fichiers",
        pages: ["names-and-addresses", "webette-files", "navigation-plans", "cartridge-format"] },
      { en: "Configuration", fr: "Configuration",
        pages: ["site-configuration", "media-settings", "tool-configuration"] },
      { en: "Engine", fr: "Moteur",
        pages: ["command-line", "logging", "model-and-history"] },
    ],
  },
];

function anchor(label) {
  return label?.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

// Keep punctuation with its word, both on the page and in search results.
export function frenchSpacing(text) {
  return text.replace(/« /g, "«\u00a0").replace(/ (?=[»:%])/g, "\u00a0").replace(/ (?=[;!?])/g, "\u202f");
}

export function directory(model, lang) {
  const prefix = lang === "fr" ? "/fr/" : "/";
  const collections = model.collections.filter(c =>
    c.route && c.route !== "/fr/" && c.route.startsWith("/fr/") === (lang === "fr"));
  const entries = new Map(collections.flatMap(folder => folder.entries.map(page => [page.slug, page])));
  const sections = contents.map(({ path, groups, ...label }) => {
    const route = prefix + path + "/";
    const folder = collections.find(c => c.route === route);
    if (!folder) throw new Error("Missing chapter " + route);
    return {
      path, route, course: !!groups[0].course, label: label[lang], title: folder.displayName ?? folder.name, description: folder.description,
      groups: groups.map(group => ({
        course: group.course, title: group[lang], id: anchor(group[lang]), other: anchor(group[lang === "en" ? "fr" : "en"]),
        pages: group.pages.map((key, index) => {
          const page = entries.get(key);
          if (!page) throw new Error("Missing or repeated topic " + prefix + key);
          entries.delete(key);
          return { ...page, displayName: page.displayName ?? page.name, number: group.course ? index + 1 : undefined };
        }),
      })),
    };
  });
  if (entries.size) throw new Error("Add these topics to the manual contents: " + [...entries.keys()].join(", "));
  return sections;
}
