/** Show the site's private guide as text, with the console's usual controls. */
import type { GuidePage } from "../shared/site-guide";
import { t } from "./i18n";
import { showMenu, showPopup } from "./popup";

export function showGuide(pages: GuidePage[], back: () => void, focus?: string) {
  function read(index: number) {
    const { title, body } = pages[index]!;
    const panel = document.createElement("article");
    panel.className = "text-panel site-guide";
    for (const paragraph of body.split(/\n\s*\n/)) {
      const p = document.createElement("p");
      // A cartridge cannot insert markup, remote media or links into the console.
      const parts = paragraph.replaceAll("\n", " ").split(/(`[^`]+`|\*\*[^*]+\*\*)/);
      for (const [partIndex, part] of parts.entries()) {
        if (partIndex % 2) {
          const code = part.startsWith("`");
          const mark = document.createElement(code ? "code" : "strong");
          mark.textContent = code ? part.slice(1, -1) : part.slice(2, -2);
          p.append(mark);
        } else p.append(part);
      }
      panel.append(p);
    }
    showPopup(title, [
      { label: t("common.back"), onClick: () => showGuide(pages, back, title) },
      ...(index + 1 < pages.length ? [{ label: t("guide.next"), onClick: () => read(index + 1) }] : []),
    ], panel);
  }
  showMenu(t("guide.title"), pages.map(({ title }, index) => ({
    label: title, onClick: () => read(index),
  })), { back, focus, pose: "read" });
}
