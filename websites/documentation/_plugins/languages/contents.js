// One order for both editions. Keep the published folder addresses stable
// when a lesson moves between a course, a guide and the reference.
const contents = [
  {
    path: "concept", en: "No code", fr: "Sans code", course: true,
    groups: [
      { pages: ["start", "everything-is-a-folder", "write-a-first-post", "build-and-test", "publish-a-folder"] },
    ],
  },
  {
    path: "developers", en: "Developers", fr: "Développement", course: true,
    groups: [
      { pages: ["first-site", "the-webette-model", "templates", "plugin", "cartridge"] },
    ],
  },
  {
    path: "features", en: "Guides", fr: "Guides",
    groups: [
      { en: "Get started", fr: "Prendre en main webette", pages: ["console", "learn-more", "open-from-git"] },
      { en: "Write and organize", fr: "Écrire et classer",
        pages: ["augmented-markdown", "names-and-descriptions", "draft-ignore-and-unlisted", "tags-and-dates", "navigation-and-indexes", "make-a-reading-list"] },
      { en: "Media", fr: "Illustrer une page",
        pages: ["images", "audio-and-video", "reuse-a-block", "collection-assets"] },
      { en: "Customize a site", fr: "Personnaliser un site",
        pages: ["customize-a-portfolio", "write-a-visual-novel", "templates-and-layouts", "change-the-home-page"] },
      { en: "Add features with plugins", fr: "Ajouter des fonctions avec un plugin",
        pages: ["plugins", "offer-an-rss-feed", "search-articles"] },
      { en: "Hosting and help", fr: "Hébergement et dépannage",
        pages: ["sitemap-and-server-settings", "troubleshooting"] },
    ],
  },
  {
    path: "reference", en: "Reference", fr: "Référence",
    groups: [
      { pages: ["glossary"] },
      { en: "Console and CLI", fr: "Console et CLI", pages: ["site-settings", "command-line", "logging"] },
      { en: "Engine", fr: "Moteur", pages: ["names-and-addresses", "site-configuration", "tool-configuration", "media-settings", "model-and-history"] },
      { en: "Templates", fr: "Templates", pages: ["handlebars", "template-context", "template-helpers", "navigation-plans"] },
      { en: "Plugins and cartridges", fr: "Plugins et cartouches", pages: ["write-a-plugin", "cartridge-format"] },
    ],
  },
];

function anchor(label) {
  return label?.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export function directory(model, lang) {
  const prefix = lang === "fr" ? "/fr/" : "/";
  const collections = model.collections.filter(c =>
    c.route !== "/fr/" && c.route.startsWith("/fr/") === (lang === "fr"));
  const entries = new Map(collections.flatMap(folder => folder.entries.map(page => [page.slug, page])));
  const sections = contents.map(({ path, course, groups, ...label }) => {
    const route = prefix + path + "/";
    const folder = collections.find(c => c.route === route);
    if (!folder) throw new Error("Missing chapter " + route);
    return {
      route, course, label: label[lang], title: folder.displayName ?? folder.name, description: folder.description,
      groups: groups.map(group => ({
        title: group[lang], id: anchor(group[lang]), other: anchor(group[lang === "en" ? "fr" : "en"]),
        pages: group.pages.map((key, index) => {
          const page = entries.get(key);
          if (!page) throw new Error("Missing or repeated topic " + prefix + key);
          entries.delete(key);
          return { ...page, displayName: page.displayName ?? page.name, number: course ? index + 1 : undefined };
        }),
      })),
    };
  });
  if (entries.size) throw new Error("Add these topics to the manual contents: " + [...entries.keys()].join(", "));
  return sections;
}
