// The menu and in-page links also work with JavaScript off.
const fr = document.documentElement.lang === "fr";
const directory = document.querySelector(".directory");
const outline = document.querySelector(".outline details");
const language = document.querySelector(".language");
const mobile = matchMedia("(max-width: 52rem)");
const narrow = matchMedia("(max-width: 76rem)");

function fit() {
  if (directory) directory.open = !mobile.matches;
  if (outline) outline.open = !narrow.matches;
}
fit();
mobile.addEventListener("change", fit);
narrow.addEventListener("change", fit);

const current = directory?.querySelector('[aria-current="page"]');
if (current) {
  const shelf = directory.querySelector(".shelf");
  function revealPage() {
    if (mobile.matches || !current.getClientRects().length) return;
    const box = shelf.getBoundingClientRect();
    const item = current.getBoundingClientRect();
    if (item.top < box.top || item.bottom > box.bottom) {
      shelf.scrollTop += item.top - box.top - (box.height - item.height) / 2;
    }
  }
  document.fonts.ready.then(revealPage);
  new ResizeObserver(revealPage).observe(shelf);
}

if (outline) {
  const links = [...outline.querySelectorAll("a")];
  const headings = links.map(link => document.getElementById(link.hash.slice(1)));
  function translateLink() {
    const other = links.find(link => link.hash === location.hash)?.dataset.other;
    if (language) language.hash = other || "";
  }
  translateLink();
  addEventListener("hashchange", translateLink);
  outline.addEventListener("click", event => {
    if (narrow.matches && event.target.closest("a")) outline.open = false;
  });
  let active;
  function followHeading() {
    if (narrow.matches) return;
    const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
    // Several headings can share the last screen. Keep the requested one
    // selected when there isn't enough text below it to align it at the top.
    const target = bottom ? links.findIndex(a => a.hash === location.hash) : -1;
    const at = !bottom ? headings.findLastIndex(h => h.getBoundingClientRect().top <= 48)
      : target >= 0 && headings[target].getBoundingClientRect().top >= 0 ? target : headings.length - 1;
    const link = links[at];
    if (active === link) return;
    active?.removeAttribute("aria-current");
    active = link;
    if (!active) return;
    active.setAttribute("aria-current", "location");
    const box = active.getBoundingClientRect();
    const area = outline.getBoundingClientRect();
    if (box.bottom > area.bottom) outline.scrollTop += box.bottom - area.bottom + 12;
    if (box.top < area.top) outline.scrollTop -= area.top - box.top + 12;
  }
  addEventListener("scroll", followHeading, { passive: true });
  addEventListener("hashchange", followHeading);
  narrow.addEventListener("change", followHeading);
  followHeading();
  for (const [i, h] of headings.entries()) {
    h.tabIndex = -1;
    const anchor = document.createElement("a");
    anchor.className = "permalink";
    anchor.href = links[i].hash;
    anchor.textContent = "#";
    anchor.ariaLabel = (fr ? "Lien vers " : "Link to ") + links[i].textContent;
    h.append(anchor);
  }
}

// Keep the control outside the code so selecting an example by hand still works.
for (const pre of document.querySelectorAll(".prose pre")) {
  const code = pre.querySelector("code");
  if (!code) continue;
  const figure = document.createElement("figure");
  figure.className = "snippet";
  const bar = document.createElement("figcaption");
  const caption = document.createElement("span");
  const previous = pre.previousElementSibling;
  const file = previous?.querySelector(":scope > strong:only-child > code:only-child");
  const syntax = /language-(\w+)/.exec(code.className)?.[1];
  caption.textContent = file?.textContent ||
    ({ ts: "TypeScript", js: "JavaScript", sh: "Terminal", md: "Markdown", hbs: "Handlebars",
      navigation: "navigation.webt", reference: "reference.webt", scene: fr ? "Scène · .txt" : "Scene · .txt" })[syntax] ||
    (syntax === "text" ? (fr ? "Texte" : "Text") : syntax?.toUpperCase());
  if (file && previous.textContent.trim() === file.textContent) previous.remove();
  const copy = document.createElement("button");
  const label = fr ? "Copier" : "Copy";
  copy.type = "button";
  copy.textContent = label;
  let timeout;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = fr ? "Copié\u202f!" : "Copied!";
    } catch {
      const selection = getSelection();
      selection.selectAllChildren(code);
      copy.textContent = fr ? "Texte sélectionné" : "Text selected";
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => { copy.textContent = label; }, 1800);
  });
  copy.setAttribute("aria-live", "polite");
  bar.append(caption, copy);
  pre.replaceWith(figure);
  figure.append(bar, pre);
}

const finder = document.querySelector(".search");
if (finder) {
  const input = finder.querySelector("input");
  const hits = finder.querySelector("#hits");
  const status = hits.querySelector("p");
  const list = hits.querySelector("ol");
  let index;
  let revision = 0;

  async function load() {
    const [{ makeSearch, searchTopics }, response] = await Promise.all([
      import("./search.js?rev=6"),
      fetch("/webette.json", { cache: "no-cache" }),
    ]);
    if (!response.ok) throw new Error("Missing index");
    return makeSearch(searchTopics(await response.json(), fr ? "fr" : "en"));
  }
  async function update() {
    const request = ++revision;
    const query = input.value.trim();
    hits.hidden = !query;
    if (directory) directory.hidden = Boolean(query);
    list.replaceChildren();
    status.textContent = "";
    if (!query) return;
    try {
      const search = await (index ??= load());
      if (request !== revision) return;
      const matches = search(query);
      status.textContent = !matches.length ? status.dataset.none :
        matches.length === 1 ? status.dataset.one : matches.length + " " + status.dataset.many;
      for (const { page, passage, snippet } of matches) {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = page.route + (passage.id ? "#" + passage.id : "");
        const info = document.createElement("span");
        info.textContent = page.section + (passage.heading && passage.heading !== page.title ? " · " + page.title : "");
        a.append(info, passage.heading || page.title);
        if (snippet) {
          const code = document.createElement("code");
          code.textContent = snippet;
          a.append(code);
        }
        li.append(a);
        list.append(li);
      }
    } catch {
      index = undefined;
      if (request !== revision) return;
      if (directory) directory.hidden = false;
      status.textContent = status.dataset.error;
    }
  }
  function clearSearch() {
    input.value = "";
    update();
  }
  list.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (link?.pathname === location.pathname && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      clearSearch();
      location.assign(link.href);
      (document.getElementById(link.hash.slice(1)) ?? document.querySelector("main")).focus({ preventScroll: true });
    }
  });
  input.addEventListener("input", update);
  finder.addEventListener("keydown", event => {
    if (event.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      clearSearch();
      input.focus();
    }
    if (event.key === "Enter" && event.target === input) {
      event.preventDefault();
      list.querySelector("a")?.click();
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const items = [input, ...list.querySelectorAll("a")];
      items[items.indexOf(event.target) + (event.key === "ArrowUp" ? -1 : 1)]?.focus();
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey &&
        !event.target.matches("input,textarea,select") && !event.target.isContentEditable) {
      event.preventDefault();
      input.focus();
      input.select();
    }
  });
  finder.hidden = false;
  update();
  addEventListener("pageshow", event => { if (event.persisted) update(); });
}
