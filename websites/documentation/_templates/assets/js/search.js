import { directory, frenchSpacing } from "./directory.js?rev=2";

// Readers also search with different words for the same task.
const aliases = {
  start: { fr: "collection entrée bloc débuter démarrer commencer premiers pas sans code éditer une page éditer l’accueil", en: "collection entry block start getting started first steps no code edit a page" },
  "everything-is-a-folder": { fr: "créer une page ajouter un texte hors collection", en: "add text standalone" },
  glossary: { fr: "vocabulaire glossaire définitions", en: "vocabulary definitions terminology" },
  handlebars: { fr: "syntaxe hbs accolades", en: "syntax hbs braces" },
  console: { fr: "installation installer webette application Nightly mise à jour macOS télécharger", en: "installation install the app Nightly update macOS download" },
  images: { fr: "image ajouter une photo mettre une photo ajouter des images bloc image", en: "image" },
  "audio-and-video": { fr: "son vidéo ajouter une vidéo ajouter du son", en: "sound video" },
  "build-and-test": { fr: "tester mon site aperçu local boutons quelle différence entre Test et Générer sauvegarder mon site _public", en: "test my site local preview build _public back up my site" },
  "draft-ignore-and-unlisted": { fr: "draft.webt ignore.webt unlisted.webt", en: "draft.webt ignore.webt unlisted.webt" },
  "names-and-descriptions": { fr: "name.webt description.webt modifier le titre de la page", en: "name.webt description.webt" },
  "site-settings": { fr: "webette.settings.json activer la recherche partager les données", en: "webette.settings.json enable search share site data" },
  "model-and-history": { fr: "modèle local webette.json _model", en: "local model webette.json _model" },
  "write-a-plugin": { fr: "pluginConfig", en: "pluginConfig" },
  "the-webette-model": { fr: "développer développement développeur arborescence fonctionnement comment marchent les dossiers", en: "developer development folder structure how webette works" },
  "first-site": { fr: "premier site faire un site", en: "first site build a simple site set up a website make a website new site" },
  "learn-more": { fr: "installer une cartouche insérer une cartouche créer un blog exemples", en: "install a cartridge insert a cartridge make a blog examples starters" },
  "write-a-first-post": { fr: "billet de blog premier article ajouter un article écrire un article organiser ses dossiers avec les numéros numéroter ordonner trier réordonner numérotation ordre des collections", en: "write a blog post new article add an article" },
  "publish-a-folder": { fr: "publier héberger déployer hébergement mise en ligne envoyer transférer SFTP préparer une copie générer une copie", en: "deploy hosting upload prepare a copy" },
  "augmented-markdown": { fr: "liens internes ancres mettre un lien ajouter un lien", en: "internal links anchors add a link" },
  "navigation-and-indexes": { fr: "index naviguer table des matières modifier le menu liste des articles créer une collection", en: "index navigation table of contents modify the menu change the menu article list" },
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

export function searchTopics(model, lang) {
  const label = text => lang === "fr" && text ? frenchSpacing(text) : text;
  return directory(model, lang).flatMap(section => section.groups.flatMap(group =>
    group.pages.map(page => ({
      title: label(page.displayName), route: page.route, section: section.label, description: page.description,
      aliases: aliases[page.slug]?.[lang],
      passages: (page.passages ?? []).map(p => ({ ...p, heading: label(p.heading) })),
    }))));
}

// Compare whole words first: “port” must outrank “portfolio”, “vide” must
// outrank “vidéo”. Prefixes still work while the reader is typing.
// Match “créer une page” and “Créer ma page” as a phrase in either direction.
const filler = /^(a|an|and|the|of|to|how|do|i|my|can|where|in|what|is|en|de|du|des|d|l|le|la|les|un|une|mon|ma|mes|avec|pour|comment|par|ou|c|est|quoi|je|veux)$/;
const words = text => text.normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^\p{L}\d]+/gu, " ").replace(/\bwebsite(s?)\b/g, "site$1")
  .replace(/\bentries\b/g, "entry").replace(/\bindexes\b/g, "index").trim();

function weight(field, term, points) {
  if (field.includes(" " + term + " ")) return points;
  if (field.includes(" " + term + "s ")) return points - 1;
  return field.includes(" " + term) ? points / 4 : 0;
}

const field = text => " " + words(text).split(" ").filter(word => !filler.test(word)).join(" ") + " ";

export function makeSearch(pages) {
  const index = pages.map(page => ({
    page, title: field(page.title), intro: field(page.description), aliases: field(page.aliases ?? ""),
    passages: page.passages.map(p => ({ passage: p, heading: field(p.heading), body: field(p.text) })),
  }));

  return query => {
    const phrase = field(query);
    const terms = [...new Set(phrase.split(" ").filter(Boolean))];
    // The usual word index strips the very signs a new Handlebars reader
    // might paste. Use the notation in the headings in either language.
    if (!terms.length) {
      const notation = query.replace(/[\s.…]/g, "");
      // In {{#if (eq …)}} the parentheses are the part to read first.
      const sign = notation === "{{#()}}" ? "()" : notation;
      if (!sign.startsWith("{{") && sign !== "()") return [];
      return pages.flatMap(page => {
        const passage = page.passages.find(p => p.heading.replace(/\s/g, "").includes(sign));
        return passage ? [{ page, passage, score: 1 }] : [];
      });
    }

    const expression = query.trim().startsWith("{{") ? query.trim() : "";

    const matches = [];
    for (const { page, title, intro, aliases, passages } of index) {
      // If the whole title matches, start at the top even when the words
      // happen to appear again half way down the article.
      const topic = terms.map(term => Math.max(weight(title, term, 14),
        weight(aliases, term, 12), weight(intro, term, 6)));
      const titleMatches = terms.every(term => weight(title, term, 14) >= 13);
      let best;
      for (const { passage, heading, body } of passages) {
        const points = terms.map((term, i) =>
          Math.max(topic[i], weight(heading, term, 11), weight(body, term, 3)));
        if (points.includes(0)) continue;
        let score = points.reduce((a, b) => a + b);
        if (title === phrase) score += 40;
        // A topic about blocks should precede the definition of a block.
        if (titleMatches) score += terms.length === 1 ? 24 : title.includes(phrase) ? 20 : 10;
        if (expression && passage.text.includes(expression)) score += 30;
        if (aliases.includes(phrase)) score += terms.length > 1 ? 18 : 10;
        if (intro.includes(phrase)) score += terms.length > 1 ? 10 : 4;
        if (!titleMatches && query.includes(".") && body.includes(phrase)) score += 12;
        if (!titleMatches && heading.includes(phrase)) score += heading === phrase ? 24 : 5;
        else if (!titleMatches && !aliases.includes(phrase) && !intro.includes(phrase) && body.includes(phrase)) {
          score += terms.length > 1 ? 12 : 2;
        }
        if (!best || score > best.score) best = { page, passage, score };
      }
      if (best) matches.push(best);
    }
    return matches.sort((a, b) => b.score - a.score);
  };
}
