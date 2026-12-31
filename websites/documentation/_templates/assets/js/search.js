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
