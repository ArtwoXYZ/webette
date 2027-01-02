// Pages share an address under fr/. Match headings in the order they appear.
import { directory, frenchSpacing } from "../../_templates/assets/js/directory.js";
import Prism from "./vendor/prism.js";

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
      const text = part => part.value ?? part.children?.map(text).join("") ?? "";
      const labels = head.children.map(cell => text(cell).trim());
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

// Wait until Markdown and templates have produced the page. A file name or
// a code sample must still copy exactly as the author wrote it.
function typography(options) {
  const html = options.fn(this);
  if (!french(options)) return html;
  let literal = 0;
  return new HTMLRewriter()
    .on("pre, code, kbd, samp, script, style, textarea, [lang=en]", {
      element(el) {
        literal++;
        el.onEndTag(() => { literal--; });
      },
    })
    .onDocument({
      text(chunk) {
        if (literal) return;
        const spaced = frenchSpacing(chunk.text);
        if (spaced !== chunk.text) chunk.replace(spaced, { html: true });
      },
    })
    .transform(html);
}

function pageHeadings(page) {
  const sections = [];
  const html = page.blocks.filter(block => !block.skipRender && block.type === "markdown").map(block => block.content.html).join("\n");
  new HTMLRewriter()
    .on("h2, h3", {
      element(el) { sections.push({ id: el.getAttribute("id"), heading: "", sub: el.tagName === "h3" }); },
      text(chunk) { sections.at(-1).heading += chunk.text; },
    })
    .transform(html);
  const plain = value => value.replace(/&(?:lt|gt|quot|amp);/g, entity =>
    ({ "&lt;": "<", "&gt;": ">", "&quot;": '"', "&amp;": "&" })[entity]).replace(/\s+/g, " ").trim();
  return sections.map(part => ({ ...part, heading: plain(part.heading) }));
}

export default {
  pluginId: "languages",
  transformBlock: formatExamples,
  extendTemplates(hb) {
    hb.registerHelper("typography", typography);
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
      // Only a course has a reading order. Other topics stand on their own.
      const pages = group?.pages ?? [];
      const index = pages.findIndex(page => page.route === current);
      const entry = options.data.root.entry;
      let headings = [];
      if (section?.route === current) {
        headings = section.groups.filter(g => g.title).map(g => ({ id: g.id, heading: g.title, other: g.other }));
      } else if (entry?.blocks && !["/", "/fr/"].includes(current)) {
        const translation = model.collections.flatMap(c => c.entries).find(p => p.route === address(current, other));
        const translated = translation ? pageHeadings(translation) : [];
        headings = pageHeadings(entry);
        // Keep the language link at the same section when following a deep link.
        if (headings.length === translated.length) {
          for (const [i, heading] of headings.entries()) heading.other = translated[i].id;
        }
      }
      const result = {
        sections, section, current, headings,
        courses: sections.filter(s => s.course),
        topics: sections.filter(s => !s.course),
        terms: entry?.slug === "glossary"
          ? headings.filter(h => h.sub).sort((a, b) => a.heading.localeCompare(b.heading, lang))
          : undefined,
        course: group?.course, number: index + 1, total: pages.length,
        prev: group?.course && pages[index - 1], next: group?.course && pages[index + 1],
        related: !group?.course && pages.filter(p => p.route !== current),
      };
      pagesByRoute.set(current, result);
      return result;
    });
  },
};
