// Filter only the links on this shelf. Its language and order come from the HTML.
const finder = document.querySelector(".finder");
const field = finder.querySelector("input");
const statusLine = finder.querySelector("[role=status]");
const fold = text => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("œ", "oe");

async function start() {
  const response = await fetch("/webette.json", { cache: "no-cache" });
  if (!response.ok) return;
  const model = await response.json();
  const entries = new Map(model.collections.flatMap(section => section.entries.map(entry => [entry.route, entry])));
  const cards = [];
  for (const link of document.querySelectorAll(".starters .label, .plugins .name")) {
    const entry = entries.get(link.pathname);
    if (!entry) return;
    const body = entry.passages?.map(p => p.heading + " " + p.text).join(" ");
    cards.push({
      item: link.closest("li"),
      text: fold([entry.name, entry.slug, entry.description, ...entry.tags, body].join(" ")),
    });
  }
  if (!cards.length) return;
  function filter() {
    const words = fold(field.value).match(/[\p{L}\d]+/gu) ?? [];
    let count = 0;
    for (const { item, text } of cards) {
      item.hidden = !words.every(word => text.includes(word));
      if (!item.hidden) count++;
    }
    for (const section of document.querySelectorAll("#main > section")) {
      section.hidden = !section.querySelector("li:not([hidden])");
    }
    const { none, one, many } = statusLine.dataset;
    statusLine.textContent = !words.length ? "" : !count ? none : count === 1 ? one : count + " " + many;
  }
  field.addEventListener("input", filter);
  filter();
  finder.hidden = false;
}

start().catch(() => { finder.hidden = true; });
