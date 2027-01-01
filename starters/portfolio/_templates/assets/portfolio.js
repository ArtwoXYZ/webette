/* Each project has its own page. Enhance its links when the browser can
   keep the gallery open between pages. */
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const menu = $("#menu");
const viewer = $("#viewer");
const search = $("#find-project");
const modelURL = document.currentScript.dataset.model;
const projects = [];
let media = [];
let mediaIndex = 0;
let moving = false;
let selection = "";
let request;
let lastMedia;
let pendingRoute;

function announce(text) {
  $("#announcement").textContent = text;
}

const fold = text => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("œ", "oe");

function mediaNames(blocks) {
  return blocks.flatMap(block => [block.name, ...mediaNames(block.subBlocks ?? [])]);
}

function searchProjects() {
  const terms = fold(search.value).match(/[\p{L}\d]+/gu) ?? [];
  let count = 0;
  for (const project of projects) {
    project.link.hidden = Boolean(selection && !project.tags.includes(selection)) ||
      !terms.every(term => project.text.includes(term));
    if (!project.link.hidden) count++;
  }
  $(".filter [role=status]").textContent = !terms.length ? "" : !count ? "Aucun projet trouvé." :
    count === 1 ? "1 projet trouvé" : count + " projets trouvés";
}

async function loadProjects() {
  if (!modelURL) return;
  const response = await fetch(modelURL, { cache: "no-cache" });
  if (!response.ok) return;
  const model = await response.json();
  const directory = $("#projects");
  const tags = new Set();
  for (const collection of model.collections) {
    for (const entry of collection.entries) {
      // The hub hosts the same site under /assets/portfolio/.
      const route = new URL("." + entry.route, response.url).pathname;
      const link = document.createElement("a");
      link.dataset.project = "";
      link.href = route;
      link.textContent = entry.name;
      directory.append(link);
      for (const tag of entry.tags) tags.add(tag);
      const text = fold([entry.name, entry.description, ...entry.tags, ...mediaNames(entry.blocks),
        ...(entry.passages ?? []).map(p => p.heading + " " + p.text)].join(" "));
      projects.push({ route, link, tags: entry.tags, text });
    }
  }
  if (!projects.length) return;
  for (const tag of [...tags].sort((a, b) => a.localeCompare(b, "fr"))) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.tag = tag;
    button.textContent = tag;
    $(".filter .tags").append(button);
  }
  $(".filter .tags").hidden = !tags.size;
  $(".filter").hidden = directory.hidden = false;
  document.documentElement.classList.add("indexed");
  selectFromLocation(new URL(location.href));
}

search.addEventListener("input", searchProjects);
search.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.isComposing) $("#projects a:not([hidden])")?.click();
});
menu.addEventListener("close", () => {
  search.value = "";
  searchProjects();
});

function glassTone(color) {
  const values = color.slice(1).match(/../g).map(pair => parseInt(pair, 16) / 255);
  const [r, g, b] = values.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return .2126 * r + .7152 * g + .0722 * b > .179 ? "#000" : "#fff";
}

// Pick the arrangement with the largest common height. Keep spare space
// for the controls and a little breathing room for a single large piece.
function arrange() {
  const wall = $(".gallery");
  if (!wall || !media.length) return;
  const gap = parseFloat(getComputedStyle(wall).gap);
  const width = wall.clientWidth - 8;
  const height = wall.clientHeight - 2 * gap;
  if (width <= 0 || height <= 0) return;
  const ratios = media.map(link => {
    const item = link.firstElementChild;
    const w = item.videoWidth || item.naturalWidth;
    const h = item.videoHeight || item.naturalHeight;
    // Responsive files round their dimensions differently. Use the original
    // proportions unless the browser has rotated the photo.
    const width = Number(item.getAttribute("width"));
    const height = Number(item.getAttribute("height"));
    if (width && height && (!w || (w > h) === (width > height))) return width / height;
    return w && h ? w / h : 16 / 9;
  });
  let size = 0;
  const first = width >= 600 && width > height && ratios.length <= 3 ? ratios.length : 1;
  for (let columns = first; columns <= Math.min(ratios.length, 6); columns++) {
    const rows = Math.ceil(ratios.length / columns);
    let fit = (height - gap * (rows - 1)) / rows;
    for (let start = 0; start < ratios.length; start += columns) {
      const row = ratios.slice(start, start + columns);
      fit = Math.min(fit, (width - gap * (row.length - 1)) / row.reduce((a, b) => a + b));
    }
    size = Math.max(size, fit);
  }
  const cap = width < 500 ? 1 : media.length === 1 ? .86 : .90;
  const minimum = media.length > 4 ? Math.min(140, height) : 0;
  size = Math.min(height * cap, Math.max(minimum, size));
  media.forEach((link, index) => {
    const w = Math.min(width, Math.max(1, size * ratios[index])) + "px";
    link.style.setProperty("--w", w);
    const item = link.firstElementChild;
    item.style.aspectRatio = ratios[index];
    if (item.srcset) item.sizes = w;
  });
}

// Keep one row for tags. The project details always have the whole list.
function fitTags() {
  const row = $(".tools .tags");
  if (!row) return;
  const tags = all(".tools [data-tag]");
  const more = row.querySelector(".more");
  for (const tag of tags) tag.hidden = false;
  more.hidden = true;
  if (row.scrollWidth <= row.clientWidth) return;

  more.hidden = false;
  more.textContent = "+" + tags.length;
  const gap = parseFloat(getComputedStyle(row).columnGap);
  const width = node => node.getBoundingClientRect().width;
  let room = width(row) - width(more);
  // Keep the active filter in reach even if it was picked in the menu.
  const active = row.querySelector('[aria-pressed="true"]');
  if (active) room -= width(active) + gap;
  const rest = tags.filter(tag => tag !== active);
  let count = 0;
  for (const tag of rest) {
    room -= width(tag) + gap;
    if (room < 0) break;
    count++;
  }
  for (const tag of rest.slice(count)) tag.hidden = true;
  more.hidden = count === rest.length;
  more.textContent = "+" + (rest.length - count);
}

const resize = new ResizeObserver(() => {
  arrange();
  fitTags();
});
function motion(enabled) {
  moving = enabled;
  const button = $(".motion");
  if (!button) return;
  button.querySelector("span").textContent = moving ? "Pause" : "Animer";
  button.setAttribute("aria-label", moving ? "Pause de l’animation" : "Animer l’image");
  button.classList.toggle("running", moving);
  for (const img of all("[data-motion]")) {
    img.src = moving ? img.dataset.motion : img.dataset.still;
  }
}

function matches(tag) {
  return projects.filter(project => !tag || project.tags.includes(tag));
}

function address(route, tag) {
  return tag ? route + "?tag=" + encodeURIComponent(tag) : route;
}

function selectTag(tag) {
  const active = matches(tag);
  const route = $("#main").dataset.route;
  const index = active.findIndex(project => project.route === route);
  selection = tag;
  for (const project of projects) {
    project.link.setAttribute("href", address(project.route, tag));
    if (project.route === route) project.link.setAttribute("aria-current", "page");
    else project.link.removeAttribute("aria-current");
  }
  searchProjects();
  for (const button of all("[data-tag]")) {
    const on = button.dataset.tag === tag;
    button.setAttribute("aria-pressed", String(on));
    if (button.closest(".tools")) {
      button.textContent = "#" + button.dataset.tag + (on ? " · " + (index + 1) + "/" + active.length : "");
      button.setAttribute("aria-label", button.textContent + (on ? " · Enlever le filtre" : " · Filtrer les projets"));
    }
  }
  if (index < 0) return;
  for (const arrow of all(".stage .arrow")) {
    const target = active[index + (arrow.matches(".next") ? 1 : -1)];
    arrow.hidden = index === -1 || active.length < 2;
    if (target) {
      arrow.removeAttribute("aria-disabled");
      arrow.removeAttribute("role");
      arrow.setAttribute("href", address(target.route, tag));
      arrow.title = target.link.textContent.trim();
    } else {
      // Without href an anchor would lose its role and accessible name.
      arrow.setAttribute("role", "link");
      arrow.setAttribute("aria-disabled", "true");
      arrow.removeAttribute("href");
      arrow.removeAttribute("title");
    }
  }
  fitTags();
}

function selectFromLocation(url) {
  const tag = url.searchParams.get("tag") || "";
  selectTag(matches(tag).some(p => p.route === $("#main").dataset.route) ? tag : "");
}

function mount(url) {
  const main = $("#main");
  const tone = main.style.getPropertyValue("--image").trim() || "#ecece7";
  menu.style.setProperty("--tone", tone);
  menu.style.setProperty("--menu-ink", glassTone(tone));
  if (projects.length) selectFromLocation(url);
  media = all(".work");
  resize.disconnect();
  const wall = $(".gallery");
  if (wall) {
    resize.observe(wall);
    resize.observe($(".tools"));
    for (const link of media) {
      const asset = link.firstElementChild;
      asset.addEventListener(asset.matches("video") ? "loadedmetadata" : "load", arrange, { once: true });
    }
    if (!media.length) {
      const label = document.createElement("h2");
      label.textContent = $("h1").textContent;
      label.style.color = glassTone(tone);
      wall.append(label);
    }
    if ($("[data-motion]")) {
      for (const img of all("[data-motion]")) img.dataset.still = img.src;
      const button = document.createElement("button");
      button.className = "motion";
      button.append(document.createElement("span"));
      $(".info").before(button);
      motion(!reduced.matches);
    }
    arrange();
  }
  const email = $('.page a[href^="mailto:"]');
  if (email && navigator.clipboard) {
    const button = document.createElement("button");
    button.className = "copy";
    button.textContent = "Copier l’adresse";
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(decodeURIComponent(email.href.slice(7).split("?")[0]));
        announce("Adresse copiée");
        button.textContent = "Adresse copiée";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(email);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        button.textContent = "Adresse sélectionnée";
      }
    };
    email.after(button);
  }
}

async function pageAt(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("Page unavailable");
  return new DOMParser().parseFromString(await response.text(), "text/html");
}

async function visit(url, { historyStep = true, direction = 0, focus = "" } = {}) {
  request?.abort();
  const controller = new AbortController();
  request = controller;
  pendingRoute = url.pathname;
  try {
    const doc = await pageAt(url, controller.signal);
    const next = doc.querySelector("#main");
    if (!next) throw new Error("Missing page");
    if (controller.signal.aborted) return;
    $("dialog[open]")?.close();
    if (historyStep) history.pushState(null, "", url);
    document.title = doc.title;
    const old = $("#main");
    const paper = getComputedStyle(old).backgroundColor;
    old.replaceWith(next);
    mount(url);
    window.scrollTo(0, 0);
    const control = focus && $(".stage ." + focus + "[href]:not([hidden])");
    (control || next).focus({ preventScroll: true });
    announce(next.querySelector("h1").textContent);
    if (!reduced.matches && direction) {
      next.animate([{ backgroundColor: paper }, { backgroundColor: getComputedStyle(next).backgroundColor }], { duration: 230 });
      $(".gallery")?.animate([
        { opacity: 0, transform: "translateX(" + direction * 18 + "px)" },
        { opacity: 1, transform: "none" },
      ], { duration: 230, easing: "cubic-bezier(.23,1,.32,1)" });
    }
  } catch {
    // All links also work on a normal page load.
    if (!controller.signal.aborted) location.assign(url);
  } finally {
    if (request === controller) pendingRoute = undefined;
  }
}

function step(direction, instant = false) {
  const list = matches(selection);
  const index = list.findIndex(item => item.route === (pendingRoute || $("#main").dataset.route));
  if (index < 0 && !pendingRoute) {
    const link = $(direction > 0 ? ".stage .next[href]" : ".stage .prev[href]");
    if (link) visit(new URL(link.href), { direction });
    return;
  }
  const project = list[index + direction];
  if (index < 0 || !project) return;
  const focus = document.activeElement.matches(".stage .arrow") ? (direction > 0 ? "next" : "prev") : "";
  visit(new URL(address(project.route, selection), location.href), { direction: instant ? 0 : direction, focus });
}

function filter(tag) {
  const route = $("#main").dataset.route;
  const chosen = selection === tag ? "" : tag;
  const list = matches(chosen);
  const current = list.find(item => item.route === route);
  if (!current && list.length) {
    visit(new URL(address(list[0].route, chosen), location.href));
    return;
  }
  $("dialog[open]")?.close();
  selectTag(chosen);
  history.pushState(null, "", address(location.pathname, chosen));
  announce((chosen || "Tous les projets") + " · " + list.length + (list.length > 1 ? " projets" : " projet"));
}

function enlarge(index) {
  request?.abort();
  mediaIndex = (index + media.length) % media.length;
  const link = media[mediaIndex];
  lastMedia = link;
  const thumb = link.firstElementChild;
  const vimeo = link.dataset.vimeo;
  const isVideo = link.matches(".film");
  const item = document.createElement(vimeo ? "iframe" : isVideo ? "video" : "img");
  if (vimeo) {
    item.title = link.getAttribute("aria-label");
    item.allowFullscreen = true;
    item.allow = "autoplay; fullscreen; picture-in-picture";
    item.src = "https://player.vimeo.com/video/" + vimeo + "?dnt=1&autoplay=1";
  } else if (isVideo) {
    item.controls = true;
    item.playsInline = true;
    if (thumb.matches("img")) item.poster = thumb.currentSrc || thumb.src;
    item.setAttribute("aria-label", link.getAttribute("aria-label"));
    item.src = link.href;
  } else {
    item.alt = thumb.alt;
    item.src = thumb.dataset.motion && !moving ? thumb.dataset.still : link.href;
  }
  $("#viewer video")?.pause();
  $("#viewer figure").replaceChildren(item);
  for (const arrow of all("#viewer .arrow")) arrow.hidden = media.length < 2;
  $("#viewer output").textContent = media.length > 1 ? (mediaIndex + 1) + " / " + media.length : "";
  if (!viewer.open) viewer.showModal();
  if (item.matches("video")) item.play().catch(() => {});
}

viewer.addEventListener("close", () => {
  if (viewer.open) return;
  $("#viewer video")?.pause();
  $("#viewer figure").replaceChildren();
  if (lastMedia?.isConnected) {
    lastMedia.focus({ preventScroll: true });
    lastMedia.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  lastMedia = undefined;
});

function openPanel(id) {
  request?.abort();
  document.getElementById(id).showModal();
}

document.addEventListener("click", event => {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (event.target.closest("#viewer video")) return;
  const target = event.target.closest("a, button, dialog, figure");
  if (!target) return;
  if (target.matches("[data-close]")) return target.closest("dialog").close();
  if (target.matches("dialog, #viewer figure")) {
    if (target === viewer || target.matches("#viewer figure")) viewer.close();
    else if (target === menu && event.target === menu) menu.close();
    else if (target.matches("#info")) {
      const box = target.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) target.close();
    }
    return;
  }
  if (target.matches("[data-open]")) return openPanel(target.dataset.open);
  if (target.matches('[aria-disabled="true"]')) return;
  if (target.matches("[data-tag]")) return filter(target.dataset.tag);
  if (target.matches(".motion")) return motion(!moving);
  if (!target.matches(".arrow, .work, [data-project], a[href^='/'][href$='/']") || target.target || target.hasAttribute("download")) return;
  event.preventDefault();
  if (target.matches(".work")) return enlarge(media.indexOf(target));
  const direction = target.matches(".next") ? 1 : -1;
  if (target.matches("#viewer .arrow")) return enlarge(mediaIndex + direction);
  if (target.matches(".stage .arrow")) return step(direction);
  visit(new URL(target.href));
});

document.addEventListener("keydown", event => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      event.target.closest("video, input, select, textarea, [contenteditable]")) return;
  const open = $("dialog[open]");
  const key = event.key.toLowerCase();
  const panel = key === "m" ? "menu"
    : (key === "i" || key === "arrowdown") && $("#info") ? "info"
    : (key === "l" || key === "arrowup") && media.length ? "viewer" : "";
  if (panel && (!open || open.id === panel)) {
    if (event.repeat) return;
    event.preventDefault();
    if (open) open.close();
    else if (panel === "viewer") enlarge(Math.max(0, media.indexOf(document.activeElement)));
    else openPanel(panel);
    return;
  }
  const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
  if (direction && viewer.open) {
    event.preventDefault();
    if (media.length > 1) enlarge(mediaIndex + direction);
  } else if (direction && $(".project") && !open) {
    event.preventDefault();
    step(direction, event.repeat);
  }
});

let touch;
document.addEventListener("touchcancel", () => { touch = null; });
document.addEventListener("touchstart", event => {
  touch = event.touches.length === 1 && event.target.closest(".stage, #viewer") && !event.target.closest("video")
    ? event.touches[0] : null;
}, { passive: true });
document.addEventListener("touchend", event => {
  if (!touch) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) < 52 || Math.abs(dy) * 1.8 > Math.abs(dx)) return;
  const direction = dx < 0 ? 1 : -1;
  if (viewer.open) {
    if (media.length > 1) enlarge(mediaIndex + direction);
  } else step(direction);
}, { passive: true });

window.addEventListener("popstate", () => {
  if (!location.hash) visit(new URL(location.href), { historyStep: false });
});
reduced.addEventListener("change", () => motion(!reduced.matches));
document.documentElement.classList.add("ready");
mount(new URL(location.href));
// The ordinary project links stay usable if the public model is disabled or unavailable.
loadProjects().catch(() => {});
// A font swap can change the width of every tag without resizing the footer.
document.fonts.ready.then(fitTags);
