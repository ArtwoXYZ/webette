/** A single page for the title, the story and the reader’s notebook. */
import { Journey } from "./journey.js";
import { labels } from "./labels.js";
import { draw, mix, silence } from "./stage.js";

const el = id => document.getElementById(id);
const control = name => document.querySelector(`[data-action="${name}"]`);
const game = el("game"), panel = el("panel"), pages = el("pages");
const books = JSON.parse(el("story").textContent);
const preview = !!control("map");
const base = ["visual-novel", location.pathname, document.title, preview ? "test" : "play"].join(":");
const local = new Map();
let temporary = false;

function read(key) {
  try {
    return local.get(key) ?? JSON.parse(localStorage.getItem(base + ":" + key));
  } catch { return null; }
}

function store(key, value) {
  local.set(key, value);
  try { localStorage.setItem(base + ":" + key, JSON.stringify(value)); }
  catch {
    if (!temporary) notice("unavailable");
    temporary = true;
  }
}

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const stored = read("settings");
function preference(name, min, max, fallback) {
  const num = stored?.[name];
  return Number.isInteger(num) && num >= min && num <= max ? num : fallback;
}
const prefs = {
  speed: preference("speed", 0, 5, reduced.matches ? 5 : 2),
  size: preference("size", 80, 160, 100),
  music: preference("music", 0, 100, 54),
  effects: preference("effects", 0, 100, 70),
  muted: stored?.muted === true,
  motion: typeof stored?.motion === "boolean" ? stored.motion : !reduced.matches,
};

const languages = Object.keys(books);
let lang = [read("language"), navigator.language.split("-")[0], document.documentElement.lang]
  .find(name => languages.includes(name)) ?? languages[0];
let book, t, journey, typing, delay, hideNotice;
let auto = false;
let originalFocus;

function make(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

function button(text, fn, cls = "row") {
  const node = make("button", text, cls);
  node.onclick = fn;
  return node;
}

function label(node, text) {
  node.title = text;
  node.setAttribute("aria-label", text);
}

function notice(key) {
  clearTimeout(hideNotice);
  el("notice").textContent = t[key];
  hideNotice = setTimeout(() => { el("notice").textContent = ""; }, 4100);
}

// Only make the dialogue itself a scroll target if a line doesn't fit.
function fitDialogue() {
  const words = el("words");
  words.classList.toggle("long", words.scrollHeight > words.clientHeight + 1);
}

function bookmark(slot = 0) { return read(lang + ":" + slot); }
function restore(data) { return Journey.restore(book.scenes, data, preview); }
function remember(slot = 0) { store(lang + ":" + slot, journey.bookmark()); }

function applySettings() {
  game.style.setProperty("--size", prefs.size / 100);
  game.classList.toggle("still", !prefs.motion);
  label(control("sound"), prefs.muted ? t.sound : t.mute);
  control("sound").querySelector("use").setAttribute("href", prefs.muted ? "#i-mute" : "#i-sound");
  mix(prefs, panel.open, notice);
}

function screenControl() {
  const node = control("screen");
  node.hidden = !document.fullscreenEnabled;
  label(node, document.fullscreenElement ? t.exit : t.screen);
  node.querySelector("use").setAttribute("href", document.fullscreenElement ? "#i-min" : "#i-max");
}

function startScreen(focus = true) {
  closePanel();
  clearTimeout(typing);
  automatic(false);
  silence();
  journey = null;
  book = books[lang];
  t = labels[lang] || labels.en;
  document.documentElement.lang = lang;
  document.title = book.title.join(" ");
  document.querySelector("h1").replaceChildren(...book.title.map(line => make("span", line)));
  for (const node of document.querySelectorAll("[data-copy]")) node.textContent = t[node.dataset.copy];
  for (const node of document.querySelectorAll("[data-action]")) {
    if (t[node.dataset.action]) label(node, t[node.dataset.action]);
  }
  game.className = "title-screen";
  el("play").hidden = true;
  el("title").hidden = false;
  el("languages").hidden = languages.length < 2;
  el("languages").replaceChildren(...languages.map(code => {
    const node = button(code.toUpperCase(), () => {
      lang = code;
      store("language", lang);
      startScreen();
    }, "language");
    node.lang = code;
    label(node, code === "fr" ? "FR · Français" : "EN · English");
    node.setAttribute("aria-pressed", code === lang);
    return node;
  }));
  control("menu").hidden = control("hide").hidden = true;
  const resume = restore(bookmark());
  const action = resume ? t.resume : t.begin;
  el("begin").querySelector("span").textContent = action;
  label(el("begin"), action);
  control("new").hidden = !resume;
  control("load").hidden = ![0, 1, 2, 3].some(slot => bookmark(slot));
  screenControl();
  applySettings();
  draw({ bg: book.cover }, prefs, notice);
  if (focus) el("begin").focus();
  if (preview) session(null);
}

// Test can reload on every edit. Reopen the current line if it still exists.
function session(value) {
  try {
    if (value === undefined) return JSON.parse(sessionStorage.getItem(base));
    if (value === null) sessionStorage.removeItem(base);
    else sessionStorage.setItem(base, JSON.stringify(value));
  } catch { return null; }
}

function start(path = new Journey(book.scenes), fresh = true) {
  closePanel();
  automatic(false);
  journey = path;
  el("title").hidden = el("languages").hidden = true;
  el("play").hidden = control("menu").hidden = control("hide").hidden = false;
  game.classList.remove("title-screen");
  show(fresh);
}

function schedule() {
  clearTimeout(delay);
  if (!auto || typing || !journey || panel.open || document.hidden || game.classList.contains("bare")) return;
  if (journey.choices.length || journey.ending) return automatic(false);
  const video = el("scenery").querySelector("video");
  const seconds = journey.line.full ? (video && prefs.motion ? video.duration || 8 : 4) :
    1.3 + journey.line.text.length / (prefs.speed === 5 ? 20 : 37);
  delay = setTimeout(next, seconds * 1000);
}

function automatic(enabled) {
  auto = enabled;
  control("auto").setAttribute("aria-pressed", String(auto));
  schedule();
}

function bare(hidden) {
  game.classList.toggle("bare", hidden);
  label(el("advance"), hidden ? t.show : typing ? t.reveal : t.advance);
  el("console").inert = el("rail").inert = hidden;
  if (hidden) automatic(false);
  el("advance").focus({ preventScroll: true });
}

function choices() {
  const options = el("choices");
  options.replaceChildren();
  for (const [i, choice] of journey.choices.entries()) {
    const option = button(choice.label, () => {
      if (journey.advance(i)) show(true);
    }, "answer");
    options.append(option);
  }
  options.hidden = !journey.choices.length;
  label(options, t.choice);
  const ending = el("ending");
  ending.hidden = !journey.ending;
  el("continue").hidden = !journey.line.full || !ending.hidden || !options.hidden;
  if (journey.ending) {
    ending.replaceChildren(make("span", t.end + " · " + journey.ending),
      button(t.title, () => startScreen()), button(t.again, () => start()));
  }
  el("arrow").hidden = !!journey.ending || !options.hidden;
  if ((journey.ending || !options.hidden) && document.activeElement === el("advance")) {
    (options.firstElementChild ?? ending.querySelector("button")).focus({ preventScroll: true });
  }
}

function finish() {
  clearTimeout(typing);
  typing = null;
  el("words").textContent = journey.line.text;
  fitDialogue();
  label(el("advance"), t.advance);
  choices();
  schedule();
}

function print(line, instant) {
  const words = el("words");
  el("spoken").textContent = (line.speaker ? line.speaker + ". " : "") + line.text;
  el("speaker").textContent = line.speaker || "";
  el("speaker").hidden = !line.speaker;
  el("box").hidden = !!line.full;
  el("continue").hidden = true;
  el("choices").hidden = el("ending").hidden = el("arrow").hidden = true;
  words.scrollTop = 0;
  if (instant || line.full || prefs.speed === 5) return finish();

  // Reserve the entire line from the start to avoid reflow at word boundaries.
  const text = document.createTextNode("");
  const rest = make("span", line.text, "unread");
  words.replaceChildren(text, rest);
  fitDialogue();
  label(el("advance"), t.reveal);
  const pieces = Intl.Segmenter
    ? Array.from(new Intl.Segmenter(lang, { granularity: "grapheme" }).segment(line.text), part => part.segment)
    : Array.from(line.text);
  const speed = [85, 52, 29, 18, 10][prefs.speed];
  let at = 0;
  function tick() {
    const piece = pieces[at++];
    text.appendData(piece);
    rest.textContent = line.text.slice(text.length);
    if (at >= pieces.length) return finish();
    typing = setTimeout(tick, speed * (/[.…?!]/.test(piece) ? 5 : /[,—]/.test(piece) ? 2 : 1));
  }
  tick();
}

function show(fresh = false) {
  clearTimeout(typing);
  typing = null;
  clearTimeout(delay);
  if (!fresh) silence();
  const line = journey.line;
  game.classList.toggle("full", !!line.full);
  control("back").disabled = journey.first;
  bare(false);
  draw(line, prefs, notice, fresh);
  print(line, !fresh);
  remember();
  if (preview) session({ lang, data: journey.bookmark() });
}

function next() {
  if (game.classList.contains("bare")) return bare(false);
  if (typing) return finish();
  // An enlarged line may need several screens. Read it all before moving on.
  const words = el("words");
  if (words.clientHeight && words.scrollTop + words.clientHeight < words.scrollHeight - 1) {
    words.scrollBy(0, words.clientHeight * .8);
    schedule();
    return;
  }
  if (journey.advance()) show(true);
  else (el("choices").querySelector("button") ?? el("ending").querySelector("button"))?.focus();
}

function back() {
  automatic(false);
  if (journey.back()) show();
}
// Use one native dialog so focus, Escape and the inert background work together.
function closePanel() {
  if (!panel.open) return;
  panel.close();
  if (originalFocus?.isConnected) originalFocus.focus({ preventScroll: true });
  else (journey ? el("advance") : el("begin")).focus();
  mix(prefs, false, notice);
  schedule();
}

function openPanel(name, heading = t[name]) {
  if (!panel.open) originalFocus = document.activeElement;
  automatic(false);
  pages.replaceChildren();
  panel.dataset.page = name;
  el("heading").textContent = heading;
  if (!panel.open) panel.showModal();
  control("close").focus();
  pages.scrollTop = 0;
  mix(prefs, true, notice);
}

function settings() {
  openPanel("settings");
  const controls = make("div", "", "adjustments");
  pages.append(controls);
  function setting(key, min, max, step) {
    const row = make("label", t[key]);
    const input = make("input");
    const value = make("span");
    row.append(value, input);
    input.type = step ? "range" : "checkbox";
    input.setAttribute("aria-label", t[key]);
    if (step) {
      input.min = min;
      input.max = max;
      input.step = step;
      input.value = prefs[key];
    } else input.checked = prefs[key];
    function caption() {
      if (!step) return;
      value.textContent = key === "speed" ? t.speeds[prefs[key]] : prefs[key] + " %";
      input.setAttribute("aria-valuetext", value.textContent);
    }
    caption();
    input.oninput = () => {
      prefs[key] = step ? input.valueAsNumber : input.checked;
      if (key === "speed" && typing) finish();
      if (key === "motion") draw(journey?.line || { bg: book.cover }, prefs, notice);
      caption();
      applySettings();
      store("settings", prefs);
    };
    controls.append(row);
  }
  setting("speed", 0, 5, 1);
  setting("size", 80, 160, 10);
  setting("motion");
  setting("music", 0, 100, 1);
  setting("effects", 0, 100, 1);
  setting("muted");
  pages.append(make("h3", t.keyboard));
  for (const [command, label] of t.shortcuts) {
    const row = make("div", "", "shortcut");
    row.append(make("kbd", command), make("span", label));
    pages.append(row);
  }
}

function journal() {
  openPanel("history");
  for (const [i, visit] of journey.visits.entries()) {
    pages.append(make("h3", visit.scene.name));
    for (const [j, line] of visit.lines.entries()) {
      if (visit === journey.here && j > journey.offset) break;
      const row = button("", () => {
        closePanel();
        journey.rewind(i, j);
        show();
      }, "row line");
      row.title = t.book;
      if (line.speaker) row.append(make("b", line.speaker));
      row.append(make("span", line.text));
      if (i === journey.visits.length - 1 && j === journey.offset) row.setAttribute("aria-current", "step");
      pages.append(row);
    }
  }
  pages.scrollTop = pages.scrollHeight;
}

function confirmNew() {
  openPanel("new", t.restart);
  pages.append(make("p", t.caution),
    button(t.cancel, closePanel), button(t.confirm, () => start(), "row primary"));
}

function slots(save) {
  openPanel(save ? "save" : "load");
  pages.append(make("p", temporary ? t.unavailable : t.storage));
  const date = new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeStyle: "short" });
  for (const i of save ? [1, 2, 3] : [0, 1, 2, 3]) {
    const data = bookmark(i);
    const point = restore(data);
    function write() {
      remember(i);
      closePanel();
      notice(temporary ? "unavailable" : "saved");
    }
    function choose() {
      if (!save) return start(point, false);
      if (!data) return write();
      openPanel("overwrite", t.overwrite);
      pages.append(make("p", t.slot + " " + i + " · " + (point?.here.scene.name || t.incompatible)),
        button(t.cancel, () => slots(true)), button(t.replace, write, "row primary"));
    }
    const row = button("", choose, "row slot");
    row.disabled = !save && !point;
    const caption = make("span");
    caption.append(make("b", i ? t.slot + " " + i : t.automatic));
    if (point) {
      const bg = point.line.bg || {};
      const source = bg.image || bg.poster;
      if (source) {
        const image = new Image();
        image.alt = "";
        image.src = source;
        row.append(image);
      }
      caption.append(make("span", point.here.scene.name + " · " + date.format(data.time)), make("small", point.line.text));
    } else caption.append(make("span", data ? t.incompatible : t.empty));
    row.append(caption);
    pages.append(row);
  }
}

function map() {
  openPanel("map");
  showSceneMap(pages, book, journey, path => {
    start(restore({ path, offset: 0, time: Date.now() }), false);
  }, lang === "fr");
}

const actions = {
  begin() {
    const resume = restore(bookmark());
    start(resume || new Journey(book.scenes), !resume);
  },
  new: confirmNew,
  advance: next, back, history: journal, settings, map,
  save: () => slots(true),
  load: () => slots(false),
  auto: () => automatic(!auto),
  hide: () => bare(true),
  close: closePanel,
  menu() {
    openPanel("menu");
    pages.append(button(t.return, closePanel, "row primary"), button(t.settings, settings),
      button(t.save, actions.save), button(t.load, actions.load), button(t.title, () => startScreen()));
    if (preview) pages.append(button(t.map, map));
  },
  credits() {
    openPanel("credits");
    pages.append(make("h3", book.title.join(" ")), ...t.creditCopy.map(text => make("p", text)));
  },
  sound() {
    prefs.muted = !prefs.muted;
    applySettings();
    store("settings", prefs);
  },
  async screen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { notice("screenError"); }
  },
};

document.querySelectorAll("[data-action]").forEach(node => {
  node.addEventListener("click", () => actions[node.dataset.action]());
});
el("words").addEventListener("click", () => {
  if (window.getSelection()?.isCollapsed) next();
});
panel.addEventListener("cancel", e => { e.preventDefault(); closePanel(); });
panel.addEventListener("click", e => {
  if (e.target !== panel) return;
  const r = panel.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closePanel();
});

document.addEventListener("keydown", event => {
  if (panel.open || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
  const key = event.key;
  if (key === "Tab") {
    if (game.classList.contains("bare")) bare(false);
    return;
  }
  if (event.repeat && ["Enter", " ", "ArrowRight", "ArrowLeft", "Backspace"].includes(key)) {
    event.preventDefault();
    return;
  }
  if (key.toLowerCase() === "m" && preview) return map();
  if (!journey) {
    if (key === "Enter" && event.target === document.body) actions.begin();
    return;
  }
  if (game.classList.contains("bare")) {
    if (["Escape", " ", "Enter", "ArrowRight", "h", "H"].includes(key)) {
      event.preventDefault();
      bare(false);
    }
    return;
  }
  if (key === "Escape") {
    // Otherwise the same keystroke dismisses the dialog it just opened.
    event.preventDefault();
    return actions.menu();
  }
  if (key === "PageDown" || key === "PageUp") {
    const words = el("words");
    if (words.classList.contains("long")) {
      event.preventDefault();
      words.scrollBy(0, words.clientHeight * (key === "PageDown" ? .8 : -.8));
    }
    return;
  }
  if (key.toLowerCase() === "h") return bare(true);
  if (key === "ArrowRight" || ([" ", "Enter"].includes(key) && event.target === document.body)) {
    event.preventDefault();
    next();
  }
  if (["ArrowLeft", "Backspace"].includes(key)) {
    event.preventDefault();
    back();
  }
  if (["ArrowDown", "ArrowUp"].includes(key) && !el("choices").hidden) {
    event.preventDefault();
    const options = [...el("choices").children];
    const i = options.indexOf(document.activeElement);
    const delta = key === "ArrowDown" ? 1 : -1;
    options[i === -1 ? 0 : (i + delta + options.length) % options.length].focus();
  }
});
document.addEventListener("fullscreenchange", screenControl);
new ResizeObserver(fitDialogue).observe(el("words"));
document.addEventListener("visibilitychange", () => { mix(prefs, panel.open, notice); schedule(); });

const previous = preview && session();
startScreen(false);
if (previous?.lang === lang) {
  const prior = restore(previous.data);
  if (prior) start(prior, false);
}
