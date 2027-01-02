import { directory, frenchSpacing } from "./directory.js?rev=3";

// Readers also search with different words for the same task.
const aliases = {
  start: { fr: "débuter démarrer commencer premiers pas sans code éditer une page éditer l’accueil", en: "start getting started first steps no code edit a page" },
  "everything-is-a-folder": { fr: "créer une page ajouter un texte hors collection", en: "add text standalone" },
  glossary: { fr: "vocabulaire glossaire définitions", en: "vocabulary definitions terminology" },
  handlebars: { fr: "syntaxe hbs accolades afficher", en: "syntax hbs braces show display" },
  console: { fr: "installation installer webette application Nightly mise à jour macOS télécharger", en: "installation install the app Nightly update macOS download" },
  images: { fr: "image ajouter une photo mettre une photo ajouter des images bloc image", en: "image photo add a picture insert an image" },
  "audio-and-video": { fr: "son vidéo ajouter une vidéo ajouter du son", en: "sound video" },
  "build-and-test": { fr: "tester mon site aperçu local boutons quelle différence entre Test et Générer sauvegarder mon site _public", en: "test my site local preview build _public back up my site" },
  "draft-ignore-and-unlisted": { fr: "draft.webt ignore.webt unlisted.webt", en: "draft.webt ignore.webt unlisted.webt" },
  "names-and-descriptions": { fr: "name.webt description.webt modifier le titre de la page", en: "name.webt description.webt" },
  "site-settings": { fr: "webette.settings.json activer la recherche partager les données", en: "webette.settings.json enable search share site data" },
  "model-and-history": { fr: "modèle local webette.json _model", en: "local model webette.json _model" },
  "plugin-settings": { fr: "pluginConfig paramètres d’un plugin configurer un plugin", en: "pluginConfig plugin settings configure a plugin" },
  "the-webette-model": { fr: "arborescence fonctionnement comment marchent les dossiers", en: "folder structure how webette works" },
  "first-site": { fr: "développer avec webette développement développeur premier site faire un site dossier vide", en: "develop with webette developer development first site build a simple site set up a website make a website new site empty folder" },
  "learn-more": { fr: "installer une cartouche insérer une cartouche créer un blog exemples", en: "install a cartridge insert a cartridge make a blog examples starters" },
  "write-a-first-post": { fr: "billet de blog premier article ajouter un article écrire un article organiser ses dossiers avec les numéros numéroter ordonner trier réordonner numérotation ordre des collections", en: "write a blog post new article add an article" },
  publishing: { fr: "publier mon site héberger déployer hébergement mise en ligne envoyer transférer SFTP préparer une copie générer une copie", en: "publish my site deploy hosting upload SFTP prepare a copy" },
  "augmented-markdown": { fr: "syntaxe Markdown", en: "Markdown syntax" },
  "navigation-and-indexes": { fr: "index naviguer liste des articles créer une collection", en: "index navigation article list" },
  "make-a-reading-list": { fr: "menu modifier le menu changer le menu créer un menu table des matières", en: "menu modify the menu change the menu edit the menu create a menu table of contents" },
  "command-line": { fr: "serveur local", en: "local server" },
  "site-configuration": { fr: "fichier de configuration", en: "configuration file" },
  "names-and-addresses": { fr: "URL titre affiché nom affiché", en: "URL display name" },
  "write-a-visual-novel": { fr: "visual novel sauvegarde", en: "game saves" },
  plugins: { fr: "installer un plugin ajouter une extension", en: "install a plugin install an extension" },
  plugin: { fr: "créer un plugin", en: "create a plugin make a plugin" },
  cartridge: { fr: "fabriquer une cartouche", en: "package a cartridge make a cartridge" },
  "cartridge-format": { fr: "configurer une cartouche configuration de cartouche", en: "configure a cartridge cartridge settings" },
  "webette-files": { fr: "liste des fichiers .webt", en: "list of .webt files" },
  "template-context": { fr: "template données par page", en: "template data by page" },
  troubleshooting: { fr: "aide erreur problème ne marche pas", en: "help error problem not working" },
};

// Keep a synonym with its answer, even when the page covers several topics.
const sectionKeywords = {
  "ecrire-du-texte": "mise en forme barrer un mot texte barré gras italique",
  "write-text": "formatting strike out a word strikethrough bold italics",
  "listes-et-cases-a-cocher": "liste de tâches cases à cocher checklist",
  "lists-and-checkboxes": "task list checkbox checklist",
  "lier-deux-pages": "insérer un lien ajouter un lien interne lien vers une entrée lien vers une collection lien vers un bloc",
  "link-two-pages": "make a link insert a link add a link internal link link to an entry link to a collection link to a block",
  "titres-et-paragraphes": "bloc de code saut de ligne retour à la ligne citation",
  "headings-and-paragraphs": "code block line break blockquote",
  "lien-introuvable": "lien cassé lien brisé",
  "broken-link": "missing link dead link",
  "champs-d-une-entree": "titre entrée nom entrée résumé entrée adresse entrée date entrée accéder aux données d’une entrée variable entrée boucle",
  "entry-fields": "entry title entry name entry summary entry URL entry date entry data entry variable loop",
  "parcourir-une-liste": "for each créer une boucle entrées parcourir les entrées pour chaque entrée",
  "loop-over-a-list": "for each loop over entries iterate entries",
  "choisir-entre-deux-cas": "if else unless condition",
  "choose-between-two-cases": "if else unless condition",
  "site-et-collection": "boucle titre du site titre de la collection courante nom de la collection",
  "site-and-collection": "loop site title current collection title collection name",
  "lire-une-valeur": "collection parente",
  "read-a-value": "parent collection",
  "inserer-un-partial": "partials",
  "insert-a-partial": "partials",
  "ordre-des-hooks": "hooks",
  "hook-order": "hooks",
  "creer-une-page": "README plugin",
  "generate-a-page-with-a-plugin": "plugin README",
  "dates-et-calculs": "afficher la date formater une date",
  "dates-and-calculations": "display date format a date",
  "collections-et-entrees": "boucle collections boucles imbriquées",
  "collections-and-entries": "loop collections nested loops",
  "blocs-de-texte-et-images": "boucle blocs afficher les blocs",
  "text-and-image-blocks": "loop blocks render blocks",
  "viser-un-intertitre": "ancre ancres lien vers un titre lien vers une section",
  "link-to-a-heading": "anchor anchors heading link link to a section",
  "rendu-dans-webette": "fichier txt texte brut",
  "rendering-in-webette": "txt file plain text",
  "le-modele-public": "site.publicModel webette.json",
  "the-public-model": "site.publicModel webette.json",
  "le-port-est-occupe": "port déjà utilisé port occupé",
  "the-port-is-busy": "port in use port already in use",
  "publier-par-sftp": "SFTP",
  "publish-via-sftp": "SFTP",
  "si-l-image-apparait-deux-fois": "image en double photo en double",
  "if-the-photo-appears-twice": "image appears twice duplicate image",
  "associer-un-tag-a-une-entree": "ajouter un tag",
  "tag-an-entry": "add a tag",
  "fixer-une-date": "changer la date de création modifier la date",
  "set-a-date": "change creation date edit date",
  "ordre-des-dossiers-et-des-fichiers": "ordre des entrées ordre des blocs",
  "folder-and-file-order": "entry order block order",
  "choisir-un-fichier": "masquer une page cacher une page masquer un article ne pas publier une entrée",
  "choose-a-file": "hide a page hide a post unpublish an entry",
  "ecarter-un-bloc": "exclure un fichier masquer un bloc",
  "leave-out-a-block": "exclude a file hide a block",
  "dossier-et-adresse-publique": "où mettre le CSS ajouter du CSS",
  "folder-and-public-url": "where to put CSS add CSS",
  "trouver-le-bon-template": "changer de thème modifier un thème",
  "find-the-right-template": "edit a theme change a theme",
  "verifier-et-retirer-le-plugin": "désactiver un plugin supprimer un plugin",
  "check-and-remove-the-plugin": "disable a plugin uninstall a plugin",
};

export function searchTopics(model, lang) {
  const label = text => lang === "fr" && text ? frenchSpacing(text) : text;
  return directory(model, lang).flatMap(section => section.groups.flatMap(group =>
    group.pages.map(page => ({
      title: label(page.displayName), route: page.route, section: section.label, description: page.description,
      aliases: aliases[page.slug]?.[lang], slug: page.slug, course: !!group.course,
      passages: (page.passages ?? []).map(p => ({ ...p, heading: label(p.heading) })),
    }))));
}

// Compare whole words first: “port” must outrank “portfolio”, “vide” must
// outrank “vidéo”. Prefixes still work while the reader is typing.
// Match “créer une page” and “Créer ma page” as a phrase in either direction.
const filler = /^(a|an|and|the|of|to|how|do|i|my|can|where|in|what|is|on|over|through|en|dans|de|du|des|d|l|le|la|les|un|une|mon|ma|mes|avec|pour|comment|par|ou|c|est|quoi|je|veux|sur|fait|faire)$/;
const words = text => text.normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^\p{L}\d]+/gu, " ").replace(/\bwebsite(s?)\b/g, "site$1")
  .replace(/\bentries\b/g, "entry").replace(/\bindexes\b/g, "index")
  .replace(/\b(summary|resume)\b/g, "description").replace(/\b(address|adresse)\b/g, "url")
  .replace(/\bboucler\b/g, "boucle")
  .replace(/\b(boucle|loop|entree|article|post|bloc|block|collection|condition|lien|interne|link)s\b/g, "$1").trim();

function weight(field, term, points) {
  if (field.includes(" " + term + " ")) return points;
  if (field.includes(" " + term + "s ") || (term.endsWith("eau") && field.includes(" " + term + "x "))) return points - 1;
  return field.includes(" " + term) ? points / 4 : 0;
}

const field = text => " " + words(text).split(" ").filter(word => !filler.test(word)).join(" ") + " ";

// Show the matching expression from the manual itself, including the opening
// line of a loop. A table header can mention a loop without showing its body.
function expressions(page, passage) {
  if (page.slug !== "handlebars" && page.slug !== "template-helpers") return [];
  const lines = passage.text.split("\n");
  // The model keeps one table cell per line. In the two field tables the
  // third header names the loop, followed by rows of label, page and loop.
  const table = lines[2]?.match(/\{\{#each (entries|collections)\}\}$/)?.[1];
  return lines.flatMap((line, i) => {
    if (!line.startsWith("{{") && !line.startsWith("<")) return [];
    const inLoop = table && lines[i - 1]?.startsWith("{{");
    const cell = lines[i - (inLoop ? 2 : 1)];
    const label = page.slug === "handlebars" && cell && !cell.includes("{{") && !line.includes("<")
      ? field(table === "entries" ? cell + " entry entrée" : cell) : "";
    return (line.match(/\{\{\{?[^{}]+\}\}\}?/g) ?? []).map(value => ({ value, label, inLoop }));
  });
}

// A shared word such as “title” is not enough to pick between a collection
// and the site. Leave the snippet out when no row answers the whole question.
function tableExpression(code, terms, loop) {
  const keys = terms.filter(term => !/^(boucle|loop|each|chaque|current|courante|hbs|handlebars|afficher|show|display)$/.test(term));
  if (!keys.some(term => !/^(site|collection|entry|entree)$/.test(term))) return;
  const row = code.find(c => c.label && (c.inLoop === undefined || c.inLoop === loop) &&
    keys.every(term => c.label.includes(" " + term + " ")));
  return row?.value;
}

export function makeSearch(pages) {
  const index = pages.map(page => ({
    page, title: field(page.title), intro: field(page.description), aliases: field(page.aliases ?? ""),
    passages: page.passages.map(p => ({
      passage: p, heading: field(p.heading), body: field(p.text), keywords: field(sectionKeywords[p.id] ?? ""),
      code: expressions(page, p),
    })),
  }));

  return query => {
    // The port number varies when a reader pastes the console message.
    const phrase = field(query.replace(/\bport\s+\d+\b/i, "port"));
    const terms = [...new Set(phrase.split(" ").filter(Boolean))];
    // Code people paste into search often has no words. Look in the syntax
    // tables themselves so the result follows the example if it moves.
    const literal = query.trim().replace(/\[\s+\]\(\)/, "[]()");
    if (/^(?:\*{1,3}|~{2,3}|#{1,6}|>|`{1,3}|---|\||-?\s*\[[ x]?\]|!?\[\]\(\)|\[\^\d+\])$/i.test(literal)) {
      const page = pages.find(p => p.route.endsWith("/augmented-markdown/"));
      const mark = literal.replace(/^!?\[\]\(\)$/, m => m[0] === "!" ? "![" : "](")
        .replace(/^\[\^\d+\]$/, "[^").replace(/\s/g, "").toLowerCase();
      const passage = page?.passages.find(p => {
        if (/^#+$/.test(mark)) return p.text.includes("######");
        // The link options table also contains an asterisk in aria-*.
        if (mark.startsWith("*")) return p.text.split("\n").some(cell =>
          cell.match(/^\*+/)?.[0] === mark && cell.endsWith(mark));
        return p.text.replace(/\s/g, "").toLowerCase().includes(mark);
      });
      if (passage) return [{ page, passage, score: 1 }];
    }
    // The usual word index strips the very signs a new Handlebars reader
    // might paste. Use the notation in the headings in either language.
    if (!terms.length && literal !== "../") {
      const notation = query.replace(/[\s.…]/g, "");
      // In {{#if (eq …)}} the parentheses are the part to read first.
      const sign = notation === "{{#()}}" ? "()" : notation;
      if (!sign.startsWith("{{") && sign !== "()") return [];
      return pages.flatMap(page => {
        const passage = page.passages.find(p => p.heading.replace(/\s/g, "").includes(sign));
        return passage ? [{ page, passage, score: 1 }] : [];
      });
    }

    const matches = [];
    const input = literal.toLowerCase().replace(/^\{+|\}+$/g, "").trim().replace(/^helper | helper$/g, "");
    const notation = /^[{#@]|^\.\.\//.test(literal);
    const loop = /\b(boucle|loop|each|chaque)\b/.test(phrase);
    for (const { page, title, intro, aliases, passages } of index) {
      // If the whole title matches, start at the top even when the words
      // happen to appear again half way down the article.
      const topic = terms.map(term => Math.max(weight(title, term, 14),
        weight(aliases, term, 12), weight(intro, term, 6)));
      const titleMatches = terms.every(term => weight(title, term, 14) >= 13);
      let best;
      for (const { passage, heading, body, keywords, code } of passages) {
        const points = terms.map((term, i) =>
          Math.max(topic[i], weight(heading, term, 11), weight(keywords, term, 11), weight(body, term, 3)));
        if (points.includes(0)) continue;
        let score = points.reduce((a, b) => a + b, 0);
        if (title === phrase) score += 40;
        // A topic about blocks should precede the definition of a block.
        if (titleMatches) score += terms.length === 1 ? 24 : title.includes(phrase) ? 20 : 10;
        if (literal.startsWith("{{") && passage.text.includes(literal)) score += 30;
        if (page.slug === "glossary" && heading === phrase && /^(collection|entry|entree|block|bloc)$/.test(terms[0])) score += 24;
        // Prefer a usable expression in the reference to its first occurrence in a lesson.
        const call = code.find(c => c.value.toLowerCase().startsWith("{{" + input + " "));
        let snippet = code.find(c => c.value.toLowerCase() === literal.toLowerCase())?.value
          ?? call?.value ?? code.find(c => c.value.toLowerCase().includes(input))?.value;
        if (!terms.length && !snippet) continue;
        if (call) score += 7;
        if (snippet && notation) score += 60;
        else if (snippet && (literal.includes(".") ||
          snippet.match(/[a-z]+[A-Z]\w*/g)?.some(name => name.toLowerCase() === input))) score += 25;
        if (!snippet && terms.length > 1 && code.length) {
          snippet = tableExpression(code, terms, loop);
          if (snippet) score += 12;
        }
        if (!snippet && loop) {
          snippet = code.find(c => c.value.startsWith("{{#each "))?.value;
          if (snippet) score += 7;
        }
        // A whole table cell often gives the exact console label or API
        // field. A mention in a sentence is less useful for that lookup.
        if (terms.length > 1 && passage.text.split("\n").some(line => line.toLowerCase() === input)) score += 12;
        if (page.slug === "write-a-plugin" && input.startsWith("ctx.") && body.includes(phrase)) score += 24;
        if (aliases.includes(phrase)) score += terms.length > 1 ? 18 : 10;
        if (keywords.includes(phrase)) score += terms.length > 1 ? 18 : 10;
        if (intro.includes(phrase)) score += terms.length > 1 ? 10 : 4;
        if (!titleMatches && query.includes(".") && passage.text.toLowerCase().includes(input)) score += 12;
        if (!titleMatches && terms.length === 1 && weight(heading, terms[0], 11) >= 10 &&
            heading.trim().split(" ").length === 1) score += 24;
        else if (!titleMatches && heading.includes(phrase)) score += heading === phrase ? 24 : 5;
        else if (!titleMatches && !aliases.includes(phrase) && !intro.includes(phrase) && body.includes(phrase)) {
          score += terms.length > 1 ? 12 : 2;
        }
        if (!best || score > best.score) best = { page, passage, snippet, score };
      }
      if (best) matches.push(best);
    }
    return matches.sort((a, b) => b.score - a.score || Number(a.page.course) - Number(b.page.course));
  };
}
