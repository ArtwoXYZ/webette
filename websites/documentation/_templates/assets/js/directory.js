// Reading order is independent of the folder addresses shared by both languages.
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
      { course: true, en: "Build a site", fr: "Construire un site",
        pages: ["first-site", "the-webette-model", "templates", "plugin", "cartridge"] },
      { en: "Adapt a theme", fr: "Adapter un thème",
        pages: ["templates-and-layouts", "change-the-home-page", "media-in-templates", "collection-assets", "tags-in-templates", "search-articles"] },
      { en: "Use a plugin", fr: "Intégrer un plugin",
        pages: ["plugins", "offer-an-rss-feed"] },
    ],
  },
  {
    path: "features", en: "Content", fr: "Contenu",
    groups: [
      { en: "Write an entry", fr: "Composer une entrée",
        pages: ["names-and-descriptions", "augmented-markdown", "images", "audio-and-video", "reuse-a-block"] },
      { en: "Organize entries", fr: "Organiser les entrées",
        pages: ["navigation-and-indexes", "make-a-reading-list", "tags-and-dates", "draft-ignore-and-unlisted"] },
    ],
  },
  {
    path: "cookbook", en: "App", fr: "Application",
    groups: [
      { en: "Open and configure a site", fr: "Ouvrir et régler un site",
        pages: ["console", "open-from-git", "site-settings"] },
      { en: "Cartridges", fr: "Cartouches",
        pages: ["learn-more", "customize-a-portfolio", "write-a-visual-novel"] },
      { en: "Help", fr: "En cas de problème", pages: ["troubleshooting"] },
    ],
  },
  {
    path: "reference", en: "Reference", fr: "Référence",
    groups: [
      { pages: ["glossary"] },
      { en: "Files and addresses", fr: "Fichiers et adresses",
        pages: ["webette-files", "names-and-addresses", "sitemap-and-server-settings"] },
      { en: "Engine and CLI", fr: "Moteur et CLI",
        pages: ["command-line", "logging", "site-configuration", "tool-configuration", "media-settings", "model-and-history"] },
      { en: "Templates", fr: "Templates", pages: ["handlebars", "template-context", "template-helpers", "navigation-plans"] },
      { en: "Plugins and cartridges", fr: "Plugins et cartouches", pages: ["write-a-plugin", "cartridge-format"] },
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
      path, route, course: groups[0].course, label: label[lang], title: folder.displayName ?? folder.name, description: folder.description,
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
