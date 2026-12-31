// The same page lives at the same path under fr/. Build the menu, the
// in-page links and the search index from the text visitors actually read.
import { directory } from "./contents.js";
import Prism from "./vendor/prism.js";

// Readers also search with different words for the same task.
const aliases = {
  start: { fr: "collection entrée bloc débuter démarrer commencer premiers pas sans code éditer une page éditer l’accueil", en: "collection entry block start getting started first steps no code edit a page" },
  "everything-is-a-folder": { fr: "ajouter un texte hors collection", en: "add text standalone" },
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
  "the-webette-model": { fr: "développer développement développeur arborescence fonctionnement comment marchent les dossiers", en: "developer development folder structure how webette works" },
  "first-site": { fr: "premier site faire un site", en: "first site build a simple site set up a website make a website new site" },
  "learn-more": { fr: "installer une cartouche insérer une cartouche créer un blog exemples", en: "install a cartridge insert a cartridge make a blog examples starters" },
  "write-a-first-post": { fr: "billet de blog premier article ajouter un article", en: "write a blog post new article add an article" },
  "publish-a-folder": { fr: "publier héberger déployer hébergement", en: "deploy hosting upload" },
  "augmented-markdown": { fr: "liens internes ancres mettre un lien ajouter un lien", en: "internal links anchors add a link" },
  "navigation-and-indexes": { fr: "index naviguer table des matières modifier le menu liste des articles", en: "index navigation table of contents modify the menu change the menu article list" },
  "command-line": { fr: "serveur local", en: "local server" },
  "site-configuration": { fr: "fichier de configuration", en: "configuration file" },
  "names-and-addresses": { fr: "URL displayName titre affiché nom affiché", en: "URL displayName display name" },
  "write-a-visual-novel": { fr: "visual novel sauvegarde", en: "game saves" },
  plugins: { fr: "installer un plugin ajouter une extension", en: "install a plugin install an extension" },
  plugin: { fr: "créer un plugin", en: "create a plugin make a plugin" },
  cartridge: { fr: "fabriquer une cartouche", en: "package a cartridge make a cartridge" },
  "cartridge-format": { fr: "configurer une cartouche configuration de cartouche", en: "configure a cartridge cartridge settings" },
  "webette-files": { fr: "liste des fichiers .webt", en: "list of .webt files" },
  "template-context": { fr: "template", en: "template" },
  troubleshooting: { fr: "aide erreur problème ne marche pas", en: "help error problem not working" },
};

const route = ({ data }) => data.root.entry?.route ?? "/";
const french = options => route(options).startsWith("/fr/");
const address = (path, lang) => (lang === "fr" ? "/fr" : "") + path.replace(/^\/fr\//, "/");

const labels = {
  NOTE: { en: "Note", fr: "À noter" },
  CHECK: { en: "What to check", fr: "À vérifier" },
  WARNING: { en: "Warning", fr: "Attention" },
};

// webette destinations can contain spaces that ordinary Markdown URLs cannot.
Prism.languages.insertBefore("markdown", "url", {
  "site-link": {
    pattern: /!?\[[^\]\n]*\]\((?:collection|entry|block|coll|url|href):[^()\n]+\)/,
    inside: {
      label: { pattern: /(\[)[^\]]+(?=\])/, lookbehind: true },
      property: /\b(?:collection|entry|block|coll|url|href)(?=:)/,
      punctuation: /[!\[\]():,#]/,
    },
  },
});
Prism.languages.insertBefore("bash", "function", { command: /^(?:bun|git|cd)\b/m });
Prism.languages.insertBefore("handlebars", "string", {
  keyword: /^\s*else\b/,
  function: { pattern: /((?:^|\()\s*)[\w-]+(?=\s+\S)/, lookbehind: true },
});

// Only navigation and reference files use this notation. Other .webt files
// such as a title or a list of tags are plain text.
Prism.languages.webt = {
  property: /[\w ]+?(?=:)/,
  boolean: /\b(?:true|false)\b/,
  punctuation: /[:,]|^\s*-/m,
};
Prism.languages.scene = {
  keyword: /^@\w+/m,
  label: /^\[[^\]\n]+\]/m,
  operator: /->/,
  punctuation: /^-\s/m,
};

// Use canonical names for Prism's hooks, including HTML inside Handlebars.
const grammars = new Map(Object.entries({
  hbs: "handlebars", html: "markup", css: "css", xml: "xml", md: "markdown",
  ts: "typescript", js: "javascript", json: "json", sh: "bash",
  reference: "webt", navigation: "webt", scene: "scene",
}));

function formatExamples(block, { entry }) {
  if (block.type !== "markdown") return;
  const lang = entry.route.startsWith("/fr/") ? "fr" : "en";
  for (const node of block.content?.ast?.children ?? []) {
    if (node.type === "table") {
      // A narrow table reads down each row. Keep its header next to each value.
      const [head, ...rows] = node.children;
      const labels = head.children.map(cell => cell.children.map(part => part.value).join("").trim());
      node.data = { hProperties: { role: "table" } };
      for (const row of rows) {
        row.data = { hProperties: { role: "row" } };
        row.children.forEach((cell, i) => {
          cell.data = { hProperties: { role: "cell", dataLabel: labels[i] } };
        });
      }
      continue;
    }
    if (node.type === "code" && grammars.has(node.lang)) {
      const grammar = grammars.get(node.lang);
      const html = Prism.highlight(node.value, Prism.languages[grammar], grammar);
      node.type = "html";
      node.value = `<pre><code class="language-${node.lang}">${html}\n</code></pre>`;
      continue;
    }
    const quote = node;
    if (quote.type !== "blockquote") continue;
    const first = quote.children[0];
    const text = first?.type === "paragraph" && first.children[0];
    if (text?.type !== "text") continue;
    const marker = /^\[!(NOTE|CHECK|WARNING)\][ \t]*(?:\r?\n|$)/.exec(text.value);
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
  transformBlock: formatExamples,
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
      const section = sections.find(s => s.route === current ||
        s.groups.some(group => group.pages.some(p => p.route === current)));
      const group = section?.groups.find(g => g.pages.some(p => p.route === current));
      // Keep lessons together. Standalone articles follow their section’s reading order.
      const pages = section?.groups.filter(g => !!g.course === !!group?.course).flatMap(g => g.pages) ?? [];
      const index = pages.findIndex(page => page.route === current);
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
        sections, section, current, headings,
        terms: entry?.slug === "glossary"
          ? headings.filter(h => h.sub).sort((a, b) => a.heading.localeCompare(b.heading, lang))
          : undefined,
        course: group?.course, number: index + 1, total: pages.length,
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
