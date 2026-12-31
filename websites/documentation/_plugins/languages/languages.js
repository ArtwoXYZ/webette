// The same page lives at the same path under fr/. Build the menu, the
// in-page links and the search index from the text visitors actually read.
import { directory } from "./contents.js";

// Readers also search with different words for the same task.
const aliases = {
  start: { fr: "collection entrée bloc débuter démarrer commencer premiers pas sans code éditer une page éditer l’accueil", en: "collection entry block start getting started first steps no code edit a page" },
  glossary: { fr: "vocabulaire glossaire définitions", en: "vocabulary definitions terminology" },
  handlebars: { fr: "syntaxe hbs accolades", en: "syntax hbs braces" },
  console: { fr: "installation installer webette application Nightly mise à jour macOS télécharger", en: "installation install the app Nightly update macOS download" },
  images: { fr: "image", en: "image" },
  "audio-and-video": { fr: "son vidéo", en: "sound video" },
  "build-and-test": { fr: "tester mon site aperçu local", en: "test my site local preview" },
  "draft-ignore-and-unlisted": { fr: "draft.webt ignore.webt unlisted.webt", en: "draft.webt ignore.webt unlisted.webt" },
  "names-and-descriptions": { fr: "name.webt description.webt", en: "name.webt description.webt" },
  "site-settings": { fr: "webette.settings.json", en: "webette.settings.json" },
  "write-a-plugin": { fr: "pluginConfig", en: "pluginConfig" },
  "the-webette-model": { fr: "arborescence fonctionnement comment marchent les dossiers", en: "folder structure how webette works" },
  "first-site": { fr: "développeur premier site faire un site", en: "developer first site build a simple site set up a website make a website new site" },
  "learn-more": { fr: "créer un blog exemples", en: "make a blog examples starters" },
  "write-a-first-post": { fr: "billet de blog premier article ajouter un article", en: "write a blog post new article add an article" },
  "publish-a-folder": { fr: "publier héberger déployer hébergement", en: "deploy hosting upload" },
  "augmented-markdown": { fr: "liens internes ancres mettre un lien ajouter un lien", en: "internal links anchors add a link" },
  "navigation-and-indexes": { fr: "index naviguer table des matières modifier le menu liste des articles", en: "index navigation table of contents modify the menu change the menu article list" },
  "command-line": { fr: "serveur local", en: "local server" },
  "site-configuration": { fr: "fichier de configuration", en: "configuration file" },
  "names-and-addresses": { fr: "URL", en: "URL" },
  "write-a-visual-novel": { fr: "visual novel sauvegarde", en: "game saves" },
  plugins: { fr: "installation extension", en: "install an extension" },
  plugin: { fr: "créer un plugin", en: "create a plugin make a plugin" },
  cartridge: { fr: "fabriquer une cartouche", en: "package a cartridge make a cartridge" },
  "cartridge-format": { fr: "configurer une cartouche configuration de cartouche", en: "configure a cartridge cartridge settings" },
  "template-context": { fr: "template", en: "template" },
  troubleshooting: { fr: "aide erreur problème ne marche pas", en: "help error problem not working" },
};

const route = ({ data }) => data.root.entry?.route ?? "/";
const french = options => route(options).startsWith("/fr/");
const address = (path, lang) => (lang === "fr" ? "/fr" : "") + path.replace(/^\/fr\//, "/");

const labels = {
  NOTE: { en: "Note", fr: "À noter" },
  TIP: { en: "Tip", fr: "Astuce" },
  WARNING: { en: "Warning", fr: "Attention" },
};

// Transform the Markdown tree before rendering so links, code and search
// all use the same text. Ordinary quotes and fenced examples stay intact.
function markNotes(block, { entry }) {
  if (block.type !== "markdown") return;
  const lang = entry.route.startsWith("/fr/") ? "fr" : "en";
  for (const quote of block.content?.ast?.children ?? []) {
    if (quote.type !== "blockquote") continue;
    const first = quote.children[0];
    const text = first?.type === "paragraph" && first.children[0];
    if (text?.type !== "text") continue;
    const marker = /^\[!(NOTE|TIP|WARNING)\][ \t]*(?:\r?\n|$)/.exec(text.value);
    if (!marker) continue;

    text.value = text.value.slice(marker[0].length);
    if (!text.value) first.children.shift();
    if (!first.children.length) quote.children.shift();
    const kind = marker[1];
    quote.data = { hName: "div", hProperties: { role: "note", className: ["note"], dataKind: kind.toLowerCase() } };
    quote.children.unshift({
      type: "paragraph",
      data: { hProperties: { className: ["note-title"] } },
      children: [{ type: "text", value: labels[kind][lang] }],
    });
  }
}

function passages(page) {
  const sections = [{ heading: "", id: "", text: "" }];
  const html = page.blocks.filter(block => block.type === "markdown").map(block => block.content.html).join("\n");
  new HTMLRewriter()
    .on("h2, h3", {
      element(el) { sections.push({ id: el.getAttribute("id"), heading: "", text: "", sub: el.tagName === "h3" }); },
      text(chunk) { sections.at(-1).heading += chunk.text; },
    })
    .onDocument({ text(chunk) { sections.at(-1).text += chunk.text; } })
    .transform(html);
  const plain = value => value.replace(/&(?:lt|gt|quot|amp);/g, entity =>
    ({ "&lt;": "<", "&gt;": ">", "&quot;": '"', "&amp;": "&" })[entity]).replace(/\s+/g, " ").trim();
  return sections.map(part => ({ ...part, heading: plain(part.heading), text: plain(part.text) }));
}

export default {
  pluginId: "languages",
  transformBlock: markNotes,
  extendTemplates(hb) {
    hb.registerHelper("say", (en, fr, options) => french(options) ? fr : en);
    hb.registerHelper("address", (language, options) => address(route(options), language));
    hb.registerHelper("home", options => ["/", "/fr/"].includes(route(options)));
    hb.registerHelper("errorPage", options => ["not-found", "access-forbidden"].includes(options.data.root.layoutName));

    // Handlebars creates a fresh environment for each build.
    const editions = {};
    const pagesByRoute = new Map();
    hb.registerHelper("manual", options => {
      const current = route(options);
      if (pagesByRoute.has(current)) return pagesByRoute.get(current);
      const lang = french(options) ? "fr" : "en";
      const other = lang === "en" ? "fr" : "en";
      const model = options.data.root.model;
      const sections = editions[lang] ??= directory(model, lang);
      const examples = current === address("/cookbook/", lang);
      const section = sections.find(s => s.route === current ||
        s.groups.some(group => group.pages.some(p => p.route === current))) ?? (examples ? sections[2] : undefined);
      const pages = section?.groups[0].pages ?? [];
      const index = section?.course ? pages.findIndex(page => page.route === current) : -1;
      const entry = options.data.root.entry;
      let headings = [];
      if (section?.route === current) {
        headings = section.groups.filter(g => g.title).map(g => ({ id: g.id, heading: g.title, other: g.other }));
      } else if (entry?.blocks && !["/", "/fr/"].includes(current)) {
        const translation = model.collections.flatMap(c => c.entries).find(p => p.route === address(current, other));
        const translated = translation ? passages(translation).slice(1) : [];
        headings = passages(entry).slice(1);
        // Keep the language link at the same section when following a deep link.
        if (headings.length === translated.length) {
          for (const [i, heading] of headings.entries()) heading.other = translated[i].id;
        }
      }
      const result = {
        sections, section, examples, current, headings,
        course: index >= 0, number: index + 1, total: pages.length,
        prev: pages[index - 1], next: index >= 0 ? pages[index + 1] : undefined,
      };
      pagesByRoute.set(current, result);
      return result;
    });
  },

  async onGeneratePages(site, ctx) {
    for (const lang of ["en", "fr"]) {
      const topics = directory(site, lang).flatMap(section => section.groups.flatMap(group =>
        group.pages.map(page => ({
          title: page.displayName, route: page.route, section: section.label, description: page.description,
          aliases: aliases[page.slug]?.[lang],
          passages: passages(page).map(({ id, heading, text }) => ({ id, heading, text })),
        }))));
      await ctx.writeOutput("assets/search-" + lang + ".json", JSON.stringify(topics));
    }
  },
};
