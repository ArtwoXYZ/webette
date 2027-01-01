/** Plain text from the parts of a rendered page the theme marked for sharing. */
import { unified } from "unified";
import rehypeParse from "rehype-parse";

const parser = unified().use(rehypeParse);
type Node = ReturnType<typeof parser.parse>["children"][number];
const skip = new Set(["script", "style", "noscript", "template", "nav", "form", "button", "svg", "iframe"]);
const lines = new Set(["p", "div", "section", "h1", "li", "tr", "td", "th", "br", "blockquote", "pre", "figcaption"]);

export interface Passage {
  id: string;
  heading: string;
  text: string;
}

export function publicPassages(html: string): Passage[] {
  if (!html.includes("data-webette-text")) return [];
  let part = { id: "", heading: "", text: "" };
  const passages = [part];

  function read(node: Node, selected: boolean, heading = false) {
    if (node.type === "text" && selected) {
      if (heading) part.heading += node.value;
      else part.text += node.value.replace(/\s+/g, " ");
    }
    if (node.type !== "element") return;
    const { tagName: tag, properties } = node;
    if (skip.has(tag) || properties.hidden || properties.ariaHidden === "true" ||
      properties.dataWebetteIgnore !== undefined) return;
    const active = selected || properties.dataWebetteText !== undefined;
    const title = active && /^h[2-6]$/.test(tag);
    if (title) {
      part = { id: String(properties.id ?? ""), heading: "", text: "" };
      passages.push(part);
    }
    if (active && (lines.has(tag) || !selected)) part.text += "\n";
    for (const child of node.children) read(child, active, title || heading);
    if (active && lines.has(tag)) part.text += "\n";
  }

  for (const node of parser.parse(html).children) {
    if (node.type === "element") read(node, false);
  }
  for (const p of passages) {
    p.heading = p.heading.replace(/\s+/g, " ").trim();
    p.text = p.text.replace(/ +/g, " ").replace(/ *\n[ \n]*/g, "\n").trim();
  }
  return passages;
}
