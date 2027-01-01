import { openPublishing } from "./publish";
import { openGit } from "./git";
import type { Repository } from "../shared/git";
import { showNightly } from "./nightly";
import { insertStarter } from "./cartridge";
import { showGuide } from "./site-guide";
import type { GuidePage } from "../shared/site-guide";
import { checkConsole } from "./check";
import { normalizeLocale } from "../shared/locale";
import { audioSettings, musicChoices, type AudioSettings } from "../shared/audio-settings";
import { EFFECT_CYCLE_MS } from "./music";
import { openSiteSettings } from "./site-settings";
import { host } from "./host";
import { explain, journal, type Reaction } from "./journal";
import { folderName, resultPanel, showMenu, showOutput, showPopup, hidePopup, isPopupOpen, type PopupAction } from "./popup";
import { WebetteApi } from "./api";
import type { ApiErrorCode, SiteProblem } from "webette";
import { buildTime, getLocale, setLocale, t, type Locale } from "./i18n";
import {
  getResizedFrame,
  type ResizeEdge,
  type WindowFrame,
} from "../shared/window-frame";
import {
  configureAudio,
  endMusic,
  getAudio,
  musicLoaded,
  ensureAudioReady,
  isMuted,
  playBoot,
  playClick,
  playError,
  playSuccess,
  startMusic,
} from "./sounds";

document
  .querySelectorAll<HTMLElement>("button, label, select, input, a")
  .forEach((element) =>
    element.classList.add("electrobun-webkit-app-region-no-drag")
  );

document.documentElement.style.setProperty("--two-beats", `${EFFECT_CYCLE_MS}ms`);
const api = new WebetteApi((params) => host.apiFetch(params));

// ── DOM handles ─────────────────────────────────────────────────

const $ = <T extends HTMLElement>(selector: string): T => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
};

const els = {
  power: $<HTMLButtonElement>("#power"),
  test: $<HTMLButtonElement>("#dev"),
  testLabel: $<HTMLLabelElement>('label[for="dev"]'),
  build: $<HTMLButtonElement>("#build"),
  host: $<HTMLButtonElement>("#host"),
  mute: $<HTMLButtonElement>("#mute"),
  muteCompact: $<HTMLButtonElement>("#mute-compact"),
  settings: $<HTMLButtonElement>("#settings"),
  labels: {
    test: $<HTMLLabelElement>('label[for="dev"]'),
    build: $<HTMLLabelElement>('label[for="build"]'),
    host: $<HTMLLabelElement>('label[for="host"]'),
    mute: $<HTMLLabelElement>('label[for="mute"]'),
    muteCompact: $<HTMLLabelElement>('label[for="mute-compact"]'),
    settings: $<HTMLLabelElement>('label[for="settings"]'),
  },
  logo: $<HTMLDivElement>("#logo"),
  website: $<HTMLButtonElement>("#open-website"),
  folder: $<HTMLButtonElement>("#open-folder"),
  statusTest: $<HTMLSpanElement>("#screen-infos .test"),
  statusBuild: $<HTMLSpanElement>("#screen-infos .build"),
  statusHost: $<HTMLSpanElement>("#screen-infos .host"),
  ready: $<HTMLSpanElement>("#screen-infos .ready"),
  bebettes: {
    magic: $<HTMLDivElement>("#bebette-magic"),
    work: $<HTMLDivElement>("#bebette-work"),
    read: $<HTMLDivElement>("#bebette-read"),
  },
  loadingCells: Array.from(
    document.querySelectorAll<HTMLSpanElement>("#loading > span.lcd-item")
  ),
  version: $<HTMLSpanElement>("#version span"),
  panel: $<HTMLDivElement>("#console-panel"),
  siteName: $<HTMLSpanElement>("#site-name"),
  reaction: $<HTMLSpanElement>("#reaction"),
  bebetteImages: {
    magic: $<HTMLImageElement>("#bebette-magic img"),
    work: $<HTMLImageElement>("#bebette-work img"),
    read: $<HTMLImageElement>("#bebette-read img"),
  },
};

// ── UI state machine ────────────────────────────────────────────

type UiState =
  | "booting"
  | "idle" // no site mounted
  | "mounted" // site mounted, nothing running
  | "building"
  | "hosting"
  | "starting" // serve requested, waiting for the server
  | "stopping"
  | "serving";

interface AppState {
  ui: UiState;
  nightly?: string;
  publishing: boolean;
  git: boolean;
  repository?: string;
  siteDir: string | null;
  guide: GuidePage[];
  hasTutorial: boolean;
  previousTutorials: Partial<Record<Locale, string>>;
  recentFolders: string[];
  servePort: number | null;
  idleBebette: keyof typeof els.bebettes;
}

const state: AppState = {
  ui: "booting",
  publishing: false,
  git: false,
  siteDir: null,
  guide: [],
  hasTutorial: false,
  previousTutorials: {},
  recentFolders: [],
  servePort: null,
  idleBebette: "magic",
};

type BebetteName = keyof typeof els.bebettes;

const poses: Record<Reaction, BebetteName> = {
  first: "magic", new: "work", removed: "read", failure: "read", warning: "read", large: "magic",
};
const activity = journal(react);
window.addEventListener("pagehide", activity.close);
let reactionTimer: ReturnType<typeof setTimeout> | undefined;
let reaction: Reaction | null = null;
function react(event: Reaction) {
  clearTimeout(reactionTimer);
  reaction = event;
  els.reaction.textContent = t(`reaction.${event}`);
  els.reaction.dataset.state = event;
  setBebette(poses[event], event !== "failure");
  reactionTimer = setTimeout(clearReaction, 2600);
}

function clearReaction() {
  clearTimeout(reactionTimer);
  reaction = null;
  els.reaction.textContent = "";
  delete els.reaction.dataset.state;
  render();
}

function showJournal(back?: () => void) {
  showPopup(t("settings.logs"), [
    { label: t(back ? "common.back" : "common.close"), onClick: back },
  ], activity.open());
}

function showProblem(title: string, problem: SiteProblem | undefined, detail: string) {
  if (isPopupOpen()) return;
  let action: PopupAction = { label: t("settings.logs"), onClick: showJournal };
  if (problem?.kind === "missingTemplates") {
    action = { label: t("label.folder"), onClick: () => openFolderPopup() };
  } else if (problem?.kind === "busyPort" && state.siteDir) {
    action = {
      label: t("problem.freePort"), quiet: true,
      onClick: () => {
        hidePopup();
        return startServe(0);
      },
    };
  }
  const info = problem && explain(problem);
  showPopup(title, [action, { label: t("common.close") }],
    info ? resultPanel("read", info.title, info.hint) : textPanel(detail));
}

function setBebette(active: BebetteName | null, blink = true): void {
  for (const [name, el] of Object.entries(els.bebettes)) {
    const on = name === active;
    el.classList.toggle("lcd-active", on);
    el.setAttribute("aria-hidden", String(!on));
    el.classList.toggle("fx-blink", on && blink);
    el.classList.toggle("fx-off", !on);
  }
}

function setLcd(el: HTMLElement, on: boolean): void {
  el.classList.toggle("lcd-active", on);
}

function setEnabled(button: HTMLButtonElement, enabled: boolean): void {
  button.classList.toggle("btn-disabled", !enabled);
  button.setAttribute("aria-disabled", String(!enabled));
}

/** Re-renders every stateful element from `state`. */
function render(): void {
  const { ui } = state;
  const mounted = state.siteDir !== null;

  // Physical buttons (subtle disable, clicks still captured).
  setEnabled(els.test, ui === "mounted" || ui === "serving");
  setEnabled(els.build, ui === "mounted");
  setEnabled(els.host, ui === "mounted" && state.publishing);
  setEnabled(els.settings, ui !== "hosting");
  setEnabled(els.mute, true);
  setEnabled(els.muteCompact, true);

  // On-screen buttons.
  setEnabled(els.website, ui === "serving");
  setEnabled(els.folder, ui === "idle" || ui === "mounted" || ui === "serving");

  // LCD status words.
  setLcd(els.statusTest, ui === "starting" || ui === "serving");
  setLcd(els.statusBuild, ui === "building");
  setLcd(els.statusHost, ui === "hosting");
  setLcd(els.ready, ui === "serving");
  setLcd(els.website, ui === "serving");
  setLcd(els.folder, mounted || ui === "idle");

  // These two leave the app (browser, file explorer): say so on hover.
  els.website.title = ui === "serving" ? t("hint.openWebsite") : "";
  els.folder.title = ui === "serving" ? t("hint.openFolder") : "";

  // The cue invites a press. The light stays on while Test is running.
  els.testLabel.textContent = ` ${t(ui === "serving" ? "label.stop" : "label.test")} `;
  els.test.classList.toggle("btn-glow", ui === "serving");
  const next = ui === "idle" ? els.folder : ui === "mounted" ? els.test : ui === "serving" ? els.website : null;
  for (const button of [els.folder, els.test, els.website]) {
    button.classList.toggle("next-action", button === next);
  }
  els.siteName.hidden = ui !== "mounted" || !state.siteDir;
  const previous = Object.values(state.previousTutorials).some(dir => dir === state.siteDir);
  els.siteName.textContent = previous ? t("folder.previousTutorial") : state.siteDir ? folderName(state.siteDir) : "";
  els.siteName.title = state.siteDir ?? "";
  els.ready.hidden = !els.siteName.hidden;
  els.ready.setAttribute("aria-hidden", String(ui !== "serving"));
  for (const item of [els.statusTest, els.statusBuild, els.statusHost]) {
    item.setAttribute("aria-hidden", String(!item.classList.contains("lcd-active")));
  }
  renderMute();

  // Bebette of the moment (starting alternates via its own timer).
  if (reaction) setBebette(poses[reaction], reaction !== "failure");
  else if (ui === "idle" || ui === "mounted") setBebette(state.idleBebette);
  else if (ui === "building" || ui === "hosting") setBebette("work");
  else if (ui === "serving") setBebette("magic");
}

// ── Loading bar ─────────────────────────────────────────────────

let progressTimer: ReturnType<typeof setInterval> | null = null;

function paintProgress(cells: number): void {
  els.loadingCells.forEach((cell, i) => setLcd(cell, i < cells));
}

/** Fake-progressive fill: creeps up and holds one cell before full. */
function startProgress(): void {
  stopProgress();
  let filled = 0;
  paintProgress(0);
  progressTimer = setInterval(() => {
    if (filled < els.loadingCells.length - 1) paintProgress(++filled);
  }, 220);
}

function stopProgress(): void {
  if (progressTimer) clearInterval(progressTimer);
  progressTimer = null;
}

/** Bar snaps full, then empties at once. */
async function completeProgress(): Promise<void> {
  stopProgress();
  paintProgress(els.loadingCells.length);
  await delay(450);
  paintProgress(0);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ── Actions ─────────────────────────────────────────────────────

function rejectAction(message: string): void {
  playError();
  showPopup(message);
}

function readGuide(root: string) {
  return host.siteGuide({ root, locale: getLocale() }).catch(() => []);
}

async function mountSite(dir: string, remember = false): Promise<void> {
  let repository: string | undefined;
  if (remember) {
    const selection = await host.rememberRecentFolder({ path: dir });
    repository = selection.repository;
    if (selection.browse) return gitMenu(selection.browse);
    state.recentFolders = selection.folders;
    if (!state.recentFolders.includes(dir)) {
      playError();
      showPopup(t("folder.unavailable"), [
        { label: t("common.back"), onClick: () => openFolderPopup() },
      ], textPanel(dir));
      return;
    }
  }
  if (state.siteDir !== dir) { activity.clear(); clearReaction(); }
  state.repository = repository;
  state.guide = await readGuide(dir);
  state.siteDir = dir;
  state.ui = "mounted";
  playSuccess();
  render();
}

function applyTranslations(): void {
  document.documentElement.lang = getLocale();
  els.statusTest.textContent = t("label.test");
  els.statusBuild.textContent = t("label.build");
  els.statusHost.textContent = t("label.host");
  els.ready.textContent = t("label.ready");
  els.website.textContent = t("label.website");
  els.folder.textContent = t("label.folder");
  els.labels.build.textContent = ` ${t("label.build")} `;
  els.labels.host.textContent = ` ${t("label.host")} `;
  els.labels.mute.textContent = ` ${t("label.mute")} `;
  els.labels.muteCompact.textContent = ` ${t("label.mute")} `;
  els.labels.settings.textContent = ` ${t("label.settings")} `;
  els.power.ariaLabel = t(
    document.body.classList.contains("powered-off")
      ? "a11y.powerOn"
      : "a11y.powerOff"
  );
  els.logo.ariaLabel = t("a11y.logo");
  els.bebetteImages.magic.alt = t("a11y.bebette.magic");
  els.bebetteImages.work.alt = t("a11y.bebette.work");
  els.bebetteImages.read.alt = t("a11y.bebette.read");
  render();
}

function apiError(code: ApiErrorCode): string {
  return t(`api.${code}`);
}

function openRecentFolders() {
  const items = state.recentFolders.map(folder => ({
    label: folderName(folder), detail: folder, onClick: () => mountSite(folder, true),
  }));
  showMenu(t("folder.recent"), items, { paths: true, back: () => openFolderPopup(t("folder.recent")) });
}

function gitMenu(browse?: Repository) {
  return openGit({
    repository: state.repository, browse, current: state.siteDir,
    mount: folder => mountSite(folder, true),
    forget: () => {
      state.siteDir = null;
      state.guide = [];
      state.repository = undefined;
      state.ui = "idle";
      activity.clear();
      clearReaction();
    },
    back: () => openFolderPopup(t(browse ? "folder.choose" : state.repository ? "git.title" : "git.open")),
  });
}

function openFolderPopup(focus?: string): void {
  const { hasTutorial, recentFolders } = state;
  const items: PopupAction[] = [{
    label: t("folder.choose"),
    onClick: async () => {
      const picked = await host.pickFolder();
      if (picked) await mountSite(picked, true);
      else openFolderPopup();
    },
  }];
  if (recentFolders.length) items.push({ label: t("folder.recent"), onClick: openRecentFolders });
  if (hasTutorial) items.push({
    label: t("folder.tutorial"),
    onClick: async () => {
      const dir = await host.openTutorial({ locale: getLocale() }).catch(() => null);
      if (dir) await mountSite(dir);
      else rejectAction(t("folder.tutorialFailed"));
    },
  });
  const previous = state.previousTutorials[getLocale()];
  if (previous) items.push({
    label: t("folder.previousTutorial"),
    onClick: () => mountSite(previous),
  });
  items.push({
    label: t("starter.insert"),
    onClick: () => insertStarter(dir => mountSite(dir, true), () => openFolderPopup(t("starter.insert"))),
  });
  if (state.git) items.push({
    label: t(state.repository ? "git.title" : "git.open"),
    onClick: () => gitMenu(),
  });
  showMenu(t(state.siteDir ? "folder.replacePrompt" : "folder.mountPrompt"), items, { pose: "magic", focus });
}

async function openFolder(path: string | null): Promise<void> {
  if (!path || els.folder.hasAttribute("aria-busy")) return;
  els.folder.setAttribute("aria-busy", "true");
  try {
    const opened = await host.openPath({ path });
    if (!opened && !isPopupOpen()) showPopup(t("folder.preview"), undefined, textPanel(path));
  } catch {
    if (!isPopupOpen()) rejectAction(t("folder.unavailable"));
  } finally {
    els.folder.removeAttribute("aria-busy");
  }
}

async function runBuild(): Promise<void> {
  const root = state.siteDir;
  if (!root) return;
  playClick();
  clearReaction();
  state.ui = "building";
  render();
  startProgress();

  const result = await api.build(root);
  await completeProgress();
  state.ui = "mounted";
  render();

  if (!result.ok) {
    react("failure");
    playError();
    if (!isPopupOpen()) showPopup(t("build.requestFailed", { reason: apiError(result.code) }));
    return;
  }
  const summary = result.data;
  if (summary.ok) {
    playSuccess();
    if (isPopupOpen()) return;
    if (!summary.outputDir) {
      showPopup(t("build.model"), [
        { label: t("folder.open"), onClick: () => openFolder(summary.exportDir) },
        { label: t("common.close") },
      ], textPanel(summary.exportDir));
      return;
    }
    showOutput({
      title: t("build.completed", { duration: buildTime(summary.durationMs) }),
      name: folderName(root), path: summary.outputDir, report: summary.report, open: openFolder,
      hint: summary.report.pages ? t("build.local", { folder: folderName(summary.outputDir) }) : t("build.empty"),
      host: !state.publishing || !summary.report.pages ? undefined
        : () => openPublishing(root, hostWork),
    });
  } else {
    playError();
    react("failure");
    showProblem(t(summary.problem?.kind === "afterBuild" ? "build.saved" : "build.failed"),
      summary.problem, summary.errors.join("\n"));
  }
}

let alternateTimer: ReturnType<typeof setInterval> | null = null;

function startAlternation(): void {
  let flip = false;
  setBebette("work");
  alternateTimer = setInterval(() => {
    flip = !flip;
    setBebette(flip ? "read" : "work");
  }, 420);
}

function stopAlternation(): void {
  if (alternateTimer) clearInterval(alternateTimer);
  alternateTimer = null;
}

async function startServe(port?: number): Promise<void> {
  if (!state.siteDir) return;
  playClick();
  clearReaction();
  state.ui = "starting";
  render();
  startProgress();
  startAlternation();

  const result = await api.serve(state.siteDir, port);
  stopAlternation();

  if (!result.ok) {
    stopProgress();
    paintProgress(0);
    state.ui = "mounted";
    render();
    playError();
    react("failure");
    if (result.code === "serve_start_failed") showProblem(apiError(result.code), result.problem, result.error);
    else if (!isPopupOpen()) showPopup(apiError(result.code));
    return;
  }

  state.servePort = result.data.port;
  await completeProgress();
  state.ui = "serving";
  playSuccess();
  render();
}

async function stopServe(): Promise<void> {
  playClick();
  state.ui = "stopping";
  render();
  const result = await api.stop();
  if (!result.ok && result.code !== "no_serve_running") {
    state.ui = "serving";
    render();
    rejectAction(t("serve.stopFailed", { reason: apiError(result.code) }));
    return;
  }
  state.servePort = null;
  state.ui = "mounted";
  render();
}

// ── Button wiring ───────────────────────────────────────────────

// Firefox activates a button on Space without holding its :active style.
// Let the browser click once. Holding Enter must not toggle Test or Mute again.
for (const button of document.querySelectorAll<HTMLButtonElement>(".btn-container button")) {
  const release = () => button.classList.remove("key-held");
  button.addEventListener("keydown", event => {
    if (event.key !== " " && event.key !== "Enter") return;
    if (event.repeat) return event.preventDefault();
    button.classList.add("key-held");
  });
  button.addEventListener("keyup", event => {
    if (event.key === " " || event.key === "Enter") release();
  });
  button.addEventListener("blur", release);
}

// Keep a transfer or a native folder picker from racing another menu.
for (const button of [els.test, els.build, els.host, els.folder, els.website, els.settings, els.power]) {
  button.addEventListener("click", event => {
    if (state.ui !== "hosting") return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
}

els.test.addEventListener("click", () => {
  if (state.ui === "serving") return void stopServe();
  if (state.ui === "mounted") return void startServe();
  if (state.ui === "building") return rejectAction(t("action.buildRunning"));
  if (state.ui === "starting" || state.ui === "stopping") return;
  rejectAction(t("action.chooseFolder"));
});

els.build.addEventListener("click", () => {
  if (state.ui === "mounted") return void runBuild();
  if (state.ui === "building")
    return rejectAction(t("action.buildAlreadyRunning"));
  if (state.ui === "serving")
    return rejectAction(t("action.stopBeforeBuild"));
  rejectAction(t("action.chooseFolder"));
});

els.host.addEventListener("click", () => {
  if (!state.publishing) return rejectAction(t("host.desktop"));
  if (state.ui === "serving") return rejectAction(t("host.stop"));
  if (!state.siteDir) return rejectAction(t("action.chooseFolder"));
  if (state.ui !== "mounted") return rejectAction(t("action.operationRunning"));
  playClick();
  openPublishing(state.siteDir, hostWork);
});

async function hostWork<T>(action: () => Promise<T>) {
  hidePopup();
  clearReaction();
  state.ui = "hosting";
  render();
  startProgress();
  try {
    return await action();
  } catch {
    throw new Error(t("host.interrupted"));
  } finally {
    await completeProgress();
    state.ui = "mounted";
    render();
  }
}

function textPanel(text: string) {
  const panel = document.createElement("p");
  panel.className = "text-panel";
  panel.textContent = text;
  return panel;
}

els.settings.addEventListener("click", () => {
  playClick();
  if (["building", "starting", "stopping"].includes(state.ui)) return showJournal();
  openSettings();
});

function openSettings(focus?: string, status?: string) {
  const root = state.siteDir;
  const nightly = state.nightly;
  const audio = getAudio();
  showMenu(t("label.settings"), [
    ...(root ? [{ label: t("settings.site"), onClick: () => openSiteSettings(api, root, () => openSettings(t("settings.site"))) }] : []),
    ...(state.guide.length ? [{
      label: t("guide.title"), onClick: () => showGuide(state.guide, () => openSettings(t("guide.title"))),
    }] : []),
    { label: t("settings.language"), detail: t(getLocale() === "fr" ? "settings.french" : "settings.english"), onClick: openLanguage },
    {
      label: t("settings.music"),
      detail: t(audio.muted ? "music.muted" : `music.${audio.music}`),
      onClick: openMusic,
    },
    { label: t("settings.logs"), onClick: () => showJournal(() => openSettings(t("settings.logs"))) },
    ...(nightly ? [{
      label: t("settings.updates"), detail: `Nightly ${nightly}`,
      onClick: () => showNightly(nightly, state.ui === "serving", () => openSettings(t("settings.updates"))),
    }] : []),
    {
      label: t("settings.about"),
      onClick: showAbout,
    },
  ], { pose: "read", focus, status });
}

function showAbout() {
  const panel = document.createElement("div");
  panel.className = "about";
  const logo = new Image();
  logo.src = "assets/img/bebette.svg";
  logo.alt = "";
  panel.append(logo, textPanel(t("tagline")));
  showPopup(state.nightly ? `webette Nightly ${state.nightly}` : "webette " + els.version.textContent,
    [{ label: t("common.back"), onClick: () => openSettings(t("settings.about")) }], panel);
}

function openLanguage() {
  showMenu(t("settings.language"), [
    { label: t("settings.french"), current: getLocale() === "fr", onClick: () => changeLocale("fr") },
    { label: t("settings.english"), current: getLocale() === "en", onClick: () => changeLocale("en") },
  ], { pose: "read", back: () => openSettings(t("settings.language")) });
}

async function changeLocale(locale: Locale): Promise<void> {
  const persisted = await host.setLocale({ locale });
  setLocale(persisted);
  if (state.siteDir) state.guide = await readGuide(state.siteDir);
  applyTranslations();
  openSettings(t("settings.language"), t("settings.languageChanged"));
}

function openMusic() {
  const audio = getAudio();
  const level = document.createElement("label");
  level.className = "music-volume";
  const slider = document.createElement("input");
  slider.type = "range";
  slider.valueAsNumber = audio.volume;
  slider.disabled = audio.music === "off" || audio.muted;
  slider.oninput = () => configureAudio({ ...audio, volume: slider.valueAsNumber });
  slider.onchange = () => changeAudio({ ...audio, volume: slider.valueAsNumber });
  level.append(t("music.volume"), slider);
  showMenu(t("settings.music"), musicChoices.map(music => ({
    label: t(`music.${music}`),
    current: audio.music === music,
    onClick: () => {
      changeAudio({ ...getAudio(), music });
      openMusic();
    },
  })), {
    pose: "magic",
    below: level,
    status: audio.muted ? t("music.muted") : undefined,
    back: () => openSettings(t("settings.music")),
  });
  if (!audio.muted) void musicLoaded().then(ready => {
    if (ready || !level.isConnected) return;
    const message = document.createElement("span");
    message.setAttribute("role", "status");
    message.textContent = t("music.failed");
    level.after(message);
  });
}

function renderMute(): void {
  for (const button of [els.mute, els.muteCompact]) {
    button.classList.toggle("btn-glow", isMuted());
    button.setAttribute("aria-pressed", String(isMuted()));
  }
}

// Keep fast changes in order, even when writing the profile takes a while.
let savingAudio = Promise.resolve();
function changeAudio(next: AudioSettings) {
  configureAudio(next);
  renderMute();
  savingAudio = savingAudio.then(async () => {
    await host.setAudio(next);
  }).catch(() => {
    if (getAudio() === next) showPopup(t("music.notSaved"));
  });
}

function toggleMute(): void {
  changeAudio({ ...getAudio(), muted: !isMuted() });
  playClick();
}

els.mute.addEventListener("click", toggleMute);
els.muteCompact.addEventListener("click", toggleMute);

els.website.addEventListener("click", async () => {
  if (state.ui !== "serving" || state.servePort === null) return rejectAction(t("action.noWebsite"));
  if (els.website.hasAttribute("aria-busy")) return;
  els.website.setAttribute("aria-busy", "true");
  playClick();
  try {
    const opened = await host.openExternal({ url: `http://localhost:${state.servePort}` }).catch(() => false);
    if (!opened && !isPopupOpen()) rejectAction(t("website.unavailable"));
  } finally {
    els.website.removeAttribute("aria-busy");
  }
});

els.folder.addEventListener("click", () => {
  if (state.ui === "building" || state.ui === "starting" || state.ui === "stopping") {
    return rejectAction(t("action.operationRunning"));
  }
  if (state.ui === "serving") {
    playClick();
    void openFolder(state.siteDir);
    return;
  }
  playClick();
  openFolderPopup();
});

// ── Physical power control ─────────────────────────────────────

type PowerState = "off" | "starting" | "on" | "stopping";

const isFrameless =
  new URLSearchParams(window.location.search).get("frameless") === "1";
let powerState: PowerState = "off";

async function prepareApp(): Promise<void> {
  const [bootstrap, status] = await Promise.all([
    host.getBootstrap(),
    api.status(),
    document.fonts.ready,
  ]);

  if (bootstrap.selfCheck) void appReady.then(() => checkConsole(isFrameless));
  activity.connect(bootstrap.events);
  state.publishing = bootstrap.publishing;
  state.git = !!bootstrap.git;
  state.nightly = bootstrap.nightly;
  state.hasTutorial = bootstrap.hasTutorial;
  state.previousTutorials = bootstrap.previousTutorials;
  state.recentFolders = bootstrap.recentFolders;
  setLocale(bootstrap.locale ?? normalizeLocale(navigator.language));
  configureAudio(audioSettings(bootstrap.audio));
  applyTranslations();
  if (status.ok) {
    els.version.textContent = state.nightly ?? `v${status.data.version}`;
    if (state.nightly) {
      els.version.classList.add("nightly");
      els.version.title = `Nightly ${state.nightly}`;
    }
    if (status.data.serve && status.data.activeSite) {
      state.siteDir = status.data.activeSite;
      state.guide = await readGuide(state.siteDir);
      state.servePort = status.data.serve.port;
    }
  }

  const names: BebetteName[] = ["magic", "work", "read"];
  state.idleBebette = names[Math.floor(Math.random() * names.length)]!;
}

const appReady = prepareApp();

async function powerOn(): Promise<void> {
  if (powerState !== "off") return;
  powerState = "starting";
  document.body.classList.add("powering-on");

  // Called before the first await so WebView2 sees the user's click
  // as the gesture that unlocks Web Audio.
  const audioReady = ensureAudioReady();
  // Without a user gesture a browser can keep Web Audio suspended
  // forever: the console must light up anyway, silent if need be.
  const bootDelay = delay(900);
  await Promise.all([
    appReady,
    Promise.race([audioReady, bootDelay]),
    isFrameless ? Promise.resolve() : bootDelay,
  ]);

  playBoot();
  startMusic(1.2);
  document.body.classList.remove("powered-off", "booting", "powering-on");
  paintProgress(0);
  els.panel.inert = false;
  state.ui = state.servePort ? "serving" : "idle";
  powerState = "on";
  applyTranslations();
}

async function powerOff(): Promise<void> {
  if (powerState !== "on") return;
  powerState = "stopping";
  playClick();
  hidePopup();
  stopProgress();
  stopAlternation();
  activity.close();
  els.panel.inert = true;
  document.body.classList.add("booting", "powered-off", "shutting-down");
  els.power.ariaLabel = t("a11y.powerOn");
  endMusic();
  await Promise.all([delay(450), savingAudio]);
  if (state.servePort) await api.stop();
  const closed = await host.closeWindow();
  if (!closed) {
    // The browser preview cannot close a user-owned tab.
    window.location.reload();
  }
}

els.power.addEventListener("click", () => {
  if (powerState === "off") return void powerOn();
  if (powerState === "on") return void powerOff();
});

// ── Frameless resize regions ───────────────────────────────────

let queuedWindowFrame: WindowFrame | null = null;
let updatingWindowFrame = false;

async function flushWindowFrame(): Promise<void> {
  if (updatingWindowFrame) return;
  updatingWindowFrame = true;

  try {
    while (queuedWindowFrame) {
      const frame = queuedWindowFrame;
      queuedWindowFrame = null;
      await host.setWindowFrame(frame);
    }
  } finally {
    updatingWindowFrame = false;
  }
}

function queueWindowFrame(frame: WindowFrame): void {
  queuedWindowFrame = frame;
  void flushWindowFrame();
}

for (const handle of document.querySelectorAll<HTMLElement>(
  ".window-resize-handle"
)) {
  handle.addEventListener("pointerdown", async (event) => {
    if (!isFrameless || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();

    const edge = handle.dataset.edge as ResizeEdge;
    const pointerId = event.pointerId;
    const startX = event.screenX;
    const startY = event.screenY;
    handle.setPointerCapture(pointerId);
    const startFrame = await host.getWindowFrame();
    if (!handle.hasPointerCapture(pointerId)) return;
    document.body.classList.add("resizing-window");

    const move = (moveEvent: PointerEvent): void => {
      if (moveEvent.pointerId !== pointerId) return;
      const frame = getResizedFrame(
        startFrame,
        edge,
        moveEvent.screenX - startX,
        moveEvent.screenY - startY
      );
      queueWindowFrame(frame);
    };

    let stopped = false;
    const cleanup = (): void => {
      if (stopped) return;
      stopped = true;
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", stop);
      handle.removeEventListener("pointercancel", stop);
      handle.removeEventListener("lostpointercapture", lostCapture);
      document.body.classList.remove("resizing-window");
      if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
    };

    const stop = (stopEvent: PointerEvent): void => {
      if (stopEvent.pointerId === pointerId) cleanup();
    };

    const lostCapture = (captureEvent: PointerEvent): void => {
      if (captureEvent.pointerId === pointerId) cleanup();
    };

    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
    handle.addEventListener("lostpointercapture", lostCapture);
  });
}

// ── Status polling (keeps UI honest if things change under us) ──

setInterval(async () => {
  if (state.ui !== "serving" && state.ui !== "mounted") return;
  const result = await api.status();
  if (!result.ok || powerState !== "on") return;
  const serve = result.data.serve;
  if (state.ui === "serving" && !serve) {
    state.servePort = null;
    state.ui = "mounted";
    render();
  } else if (state.ui === "mounted" && serve && state.siteDir === result.data.activeSite) {
    state.servePort = serve.port;
    state.ui = "serving";
    render();
  }
}, 2000);

// Keep the established automatic boot on platforms that still use
// native chrome. The frameless window (Windows, macOS) waits for its
// power button.
if (!isFrameless) void powerOn();
