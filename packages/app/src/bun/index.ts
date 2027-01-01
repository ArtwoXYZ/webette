import "./env";
import { hasTutorial, openTutorial, previousTutorials } from "../shared/tutorial";
import { audioSettings, type AudioSettings } from "../shared/audio-settings";
import { publisher } from "./publication";
import { gitSites, repositoryRoot } from "./git";
import { nightlyUpdates } from "./nightly";
import { MAX_RECENT_FOLDERS, rememberFolder } from "../shared/recent-folders";
import { cartridgeSlot } from "../shared/cartridge";
import { siteGuide } from "../shared/site-guide";
import { fitsWorkArea, getInitialWindowFrame, getWorkArea, type WindowFrame } from "../shared/window-frame";
import { engineBridge } from "../shared/engine-bridge";
import type { HostRequests } from "../web/host-types";
import {
  BrowserWindow,
  Screen,
  Updater,
  Utils,
  defineElectrobunRPC,
  type ElectrobunRPCSchema,
} from "electrobun/main";
import * as fs from "node:fs";
import * as path from "node:path";
import { inventory, startApiServer, Logger, type ApiHandle } from "webette";
import { normalizeLocale, desktopLocale, type Locale } from "../shared/locale";

// ── Engine API (in-process) ─────────────────────────────────────
// The engine API runs inside the main process: no child process to
// babysit, no orphan risk — when the app dies, the API (and any
// active serve) dies with it. Port 0 lets the OS pick a free port,
// so we never clash with a CLI-launched `webette api` (4177).

const logger = new Logger({
  scope: "webette.app",
  locale: "en",
  minLevel: "info",
  compact: true,
});

const api: ApiHandle = await startApiServer({ port: 0 }, logger);
const apiBase = `http://127.0.0.1:${api.port}`;

const bridge = engineBridge(apiBase);
const selfCheckFile = process.env.WEBETTE_APP_SELF_CHECK;
const userData = selfCheckFile ? path.join(path.dirname(selfCheckFile), "profile") : Utils.paths.userData;
let checkResult: HostRequests["reportCheck"]["params"] | undefined;
let previewOpened = false;
let folderOpened = false;

// ── UI static server ────────────────────────────────────────────
// Workaround for an electrobun bug on Windows: the views:// scheme
// handler only knows js/css/png MIME types and serves everything
// else (svg, woff2…) as text/html, which breaks the whole design.
// Serving the built views folder over localhost HTTP gives correct
// MIME types (Bun.file) and dies with the process like the API.

function resolveViewsDir(): string {
  const candidates = [
    path.resolve(import.meta.dir, "../views"),
    path.resolve(process.cwd(), "../Resources/app/views"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, "main", "index.html"))) {
      return candidate;
    }
  }
  throw new Error("Cannot locate the app views folder");
}

const viewsDir = resolveViewsDir();
// Whether the window has asked for the interface yet (read by the self-check).
let uiRequested = false;
const uiServer = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  async fetch(req, server) {
    const url = new URL(req.url);
    if (url.pathname === bridge.events) {
      server.timeout(req, 0);
      return bridge.stream(req);
    }
    let pathname: string;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return new Response("Invalid path", { status: 400 });
    }
    if (pathname === "/main/index.html") uiRequested = true;
    const target = path.normalize(path.join(viewsDir, pathname));
    if (!target.startsWith(path.normalize(viewsDir) + path.sep)) {
      return new Response("Forbidden", { status: 403 });
    }
    const file = Bun.file(target);
    if (!(await file.exists())) {
      return new Response("Not found", { status: 404 });
    }
    return new Response(file);
  },
});

// ── Tutorial site resolution ────────────────────────────────────
const bundled = path.resolve(import.meta.dir, "..");
const installed = hasTutorial(bundled);
const nightly = installed
  ? await nightlyUpdates(Updater, async () => !!(await apiStatus()).serve).catch(error => {
    console.error("Could not read the installed edition", error);
    return undefined;
  })
  : undefined;
const tutorialRoot = installed ? bundled : [
  process.cwd(),
  path.resolve(import.meta.dir, "../../../../../.."),
].find(hasTutorial);
let checkedTutorial: string | undefined;

// ── Persistent app state ────────────────────────────────────────

const appStatePath = path.join(userData, "app-state.json");

interface AppState {
  recentFolders: string[];
  locale: Locale | null;
  audio: AudioSettings;
}

function loadStoredState(): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(fs.readFileSync(appStatePath, "utf8"));
    return value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function loadAppState(): AppState {
  const stored = loadStoredState();
  const folders = Array.isArray(stored.recentFolders)
    ? stored.recentFolders
        .filter((folder): folder is string => typeof folder === "string")
        .slice(0, MAX_RECENT_FOLDERS)
    : [];
  const locale = desktopLocale(stored.locale, process.env);
  return { recentFolders: folders, locale, audio: audioSettings(stored.audio) };
}

function updateAppState(patch: Partial<AppState>) {
  // Save only explicit choices. An inferred language must follow the desktop.
  fs.mkdirSync(path.dirname(appStatePath), { recursive: true });
  fs.writeFileSync(
    appStatePath,
    JSON.stringify({ ...loadStoredState(), ...patch }, null, 2)
  );
}

async function rememberRecentFolder(folder: string) {
  const repository = repositoryRoot(folder);
  if (repository === folder && !fs.existsSync(path.join(folder, "webette.config.ts"))) {
    // A site can rely entirely on engine defaults. Only intercept a repository
    // folder if there really are other sites inside it to choose from.
    const listing = await repos.open(folder);
    if (listing.ok && listing.data.sites.length) return { folders: loadAppState().recentFolders, browse: listing.data };
  }
  const recentFolders = rememberFolder(loadAppState().recentFolders, folder);
  updateAppState({ recentFolders });
  return { folders: recentFolders, repository };
}

// ── Actions outside the app ─────────────────────────────────────
// The UI can ask for two things that leave the window: a web page in
// the browser and a folder in the file explorer. Nothing else: no other
// link scheme, and no file, since opening a file would launch whatever
// program is tied to it.

function openWebPage(url: string): boolean {
  let protocol: string;
  try {
    protocol = new URL(url).protocol;
  } catch {
    return false;
  }
  if (protocol !== "http:" && protocol !== "https:") return false;
  return Utils.openExternal(url);
}

function openFolder(folder: string): boolean {
  try {
    if (!fs.statSync(folder).isDirectory()) return false;
  } catch {
    return false;
  }
  return Utils.openPath(folder);
}

// ── RPC bridge ──────────────────────────────────────────────────
// The webview cannot fetch 127.0.0.1 directly (views:// origin,
// CORS); the bun process proxies API calls instead.

type AppRPC = ElectrobunRPCSchema & {
  bun: {
    requests: HostRequests;
    messages: Record<never, never>;
  };
  webview: {
    requests: Record<never, never>;
    messages: Record<never, never>;
  };
};

let closeWindow = (): void => {};
let getWindowFrame: () => WindowFrame;
let setWindowFrame: (frame: WindowFrame) => void;

// What the window asked for, reported by the self-check: tells a window
// that never started its interface from one that just did not repaint.
const windowRequests: string[] = [];

const slot = cartridgeSlot();
// The installed self-check ejects the first two cartridges before accepting one.
const checkStarters = ["carnet", "portfolio", "portfolio", "game"];
// The installed self-check can only read an empty local manifest. It never starts OpenSSH.
const publications = publisher(selfCheckFile ? async (target, dir) => async commands => {
  if (target.alias !== "offline" || target.domain !== "example.test" ||
      commands.join() !== "get current/manifest.json active.json") throw new Error("Unexpected transfer");
  await Bun.write(path.join(dir, "active.json"), JSON.stringify({ version: 1, id: "initial", previous: null, files: {} }));
} : undefined);
const repos = gitSites(pickFolder, async () => !!(await apiStatus()).serve);

async function pickFolder() {
  const picked = await Utils.openFileDialog({
    // GTK treats the SDK's default "~/" literally and opens the app's bin folder.
    startingFolder: Utils.paths.home,
    canChooseFiles: false,
    canChooseDirectory: true,
    allowsMultipleSelection: false,
  });
  return picked[0] || null;
}

const rpc = defineElectrobunRPC<AppRPC>("bun", {
  handlers: {
    requests: {
      apiFetch: async (request: unknown) => {
        const params = request as HostRequests["apiFetch"]["params"];
        if (selfCheckFile) windowRequests.push(`api ${params.method ?? "GET"} ${params.path}`);
        return bridge.apiFetch(params);
      },
      getBootstrap: () => {
        if (selfCheckFile) windowRequests.push("getBootstrap");
        const state = loadAppState();
        return {
          hasTutorial: !!tutorialRoot,
          previousTutorials: tutorialRoot ? previousTutorials(tutorialRoot, installed ? userData : undefined) : {},
          events: bridge.events, publishing: true, git: true, selfCheck: !!selfCheckFile, nightly: nightly?.edition, ...state,
        };
      },
      updateNightly: async (params: unknown) => {
        if (!nightly) return { status: "failed" };
        return nightly.run((params as HostRequests["updateNightly"]["params"]).action);
      },
      openTutorial: async (params: unknown) => {
        if (!tutorialRoot) return null;
        const locale = normalizeLocale((params as HostRequests["openTutorial"]["params"]).locale);
        const dir = await openTutorial(tutorialRoot, locale, installed ? userData : undefined);
        if (selfCheckFile) {
          if (!installed) throw new Error("Missing packaged tutorial");
          checkedTutorial = dir;
          windowRequests.push(`openTutorial ${locale}`);
        }
        return dir;
      },
      reportCheck: (params: unknown) => {
        if (!selfCheckFile) return false;
        checkResult = params as HostRequests["reportCheck"]["params"];
        return true;
      },
      pickFolder: selfCheckFile ? () => path.join(path.dirname(selfCheckFile), "sites") : pickFolder,
      gitClone: (params: unknown) => repos.clone(params as HostRequests["gitClone"]["params"]),
      gitOpen: (params: unknown) => repos.open((params as { folder: string }).folder),
      gitReview: (params: unknown) => repos.review((params as { folder: string }).folder),
      gitApply: (params: unknown) => repos.apply((params as { token: string }).token),
      gitCancel: () => repos.cancel(),
      reviewPublication: (params: unknown) => publications.review(params as HostRequests["reviewPublication"]["params"]),
      confirmPublication: (params: unknown) =>
        publications.confirm((params as HostRequests["confirmPublication"]["params"]).token),
      cancelPublication: (params: unknown) => {
        publications.discard((params as HostRequests["cancelPublication"]["params"]).token);
        return true;
      },
      siteGuide: (params: unknown) => siteGuide(params as HostRequests["siteGuide"]["params"]),
      insertStarter: async () => {
        if (selfCheckFile) {
          const sample = checkStarters.shift();
          if (!sample) throw new Error("Missing self-check cartridge");
          return slot.insert(path.join(path.dirname(selfCheckFile), `starter-${sample}.zip`));
        }
        const downloads = Utils.paths.downloads;
        const picked = await Utils.openFileDialog({
          startingFolder: fs.statSync(downloads, { throwIfNoEntry: false })?.isDirectory() ? downloads : Utils.paths.home,
          canChooseFiles: true,
          canChooseDirectory: false,
          allowsMultipleSelection: false,
          // Electrobun passes patterns straight to GTK. The Mac and
          // Windows pickers take extensions and add the wildcard.
          allowedFileTypes: process.platform === "linux" ? "*.zip,*.ZIP" : "zip",
        });
        return picked[0] ? slot.insert(picked[0]) : null;
      },
      createFromStarter: async (params: unknown) => {
        const { name, token, trusted } = params as HostRequests["createFromStarter"]["params"];
        const parent = selfCheckFile ? path.dirname(selfCheckFile) : await pickFolder();
        return parent ? slot.create(parent, name, token, trusted) : null;
      },
      ejectStarter: () => {
        slot.eject();
        return true;
      },
      rememberRecentFolder: (params: unknown) =>
        rememberRecentFolder((params as { path: string }).path),
      setAudio: (params: unknown) => {
        const audio = audioSettings(params);
        updateAppState({ audio });
        return audio;
      },
      setLocale: (params: unknown) => {
        const locale = normalizeLocale((params as { locale: string }).locale);
        updateAppState({ locale });
        return locale;
      },
      openExternal: async (params: unknown) => {
        const { url } = params as { url: string };
        if (!selfCheckFile) return openWebPage(url);
        // Follow the same URL on the build machine without opening another app.
        const status = await apiStatus();
        const port = status.serve?.port;
        if (!port || url !== `http://localhost:${port}`) return false;
        const page = await fetch(`http://127.0.0.1:${port}/`, { redirect: "error" });
        const lang = checkedTutorial?.endsWith("tutorial-fr") ? "fr" : "en";
        if (!checkedTutorial) return false;
        const draft = lang === "fr" ? "un-brouillon" : "this-is-just-a-draft";
        const preview = await fetch(`http://127.0.0.1:${port}/playground/${draft}/`);
        const output = path.join(checkedTutorial, "_public");
        const saved = await Bun.file(path.join(checkedTutorial, ".webette/build/files.json")).json();
        const built = await inventory(output);
        previewOpened = page.ok && (await page.text()).includes(`<html lang="${lang}">`) &&
          preview.ok && (await preview.text()).includes("data-webette-preview") &&
          !fs.existsSync(path.join(output, "playground", draft)) &&
          Object.keys(built).length === Object.keys(saved.files).length &&
          Object.entries(built).every(([name, hash]) => saved.files[name] === hash);
        return previewOpened;
      },
      openPath: async (params: unknown) => {
        const folder = (params as { path: string }).path;
        if (!selfCheckFile) return openFolder(folder);
        folderOpened = folder === checkedTutorial && !!(await apiStatus()).serve;
        return folderOpened;
      },
      closeWindow: () => {
        setTimeout(closeWindow, 0);
        return true;
      },
      getWindowFrame: () => getWindowFrame(),
      setWindowFrame: (params: unknown) => {
        setWindowFrame(params as WindowFrame);
        return true;
      },
    },
  },
});

// Windows and macOS show the console as an object of its own: no system
// title bar, a power button to close it, edges to resize it. Linux keeps
// its window manager's frame, which the console cannot replace reliably.
const isFrameless = process.platform === "win32" || process.platform === "darwin";
const workArea = getWorkArea(Screen.getPrimaryDisplay());
const win = new BrowserWindow({
  title: nightly ? "Webette Nightly" : "Webette",
  frame: workArea ? getInitialWindowFrame(workArea, isFrameless) : { width: 800, height: 546 },
  url: `http://127.0.0.1:${uiServer.port}/main/index.html${isFrameless ? "?frameless=1" : ""}`,
  titleBarStyle: isFrameless ? "hidden" : "default",
  transparent: isFrameless,
  passthrough: false,
  rpc,
});
closeWindow = () => win.close();
getWindowFrame = () => win.getFrame();
setWindowFrame = ({ x, y, width, height }) =>
  win.setFrame(x, y, width, height);

// Allow the last preview render to finish and remove its temporary files before quitting.
win.on("close", async () => {
  try {
    repos.cancel();
    publications.discard();
  } finally {
    await Promise.all([uiServer.stop(true), api.stop()]).finally(() => Utils.quit());
  }
});

// ── Self-check ──────────────────────────────────────────────────
// The installed webview drives the buttons. This process independently checks
// what the engine served and wrote before the installer test takes a screenshot.

async function apiStatus() {
  const response = await fetch(`${apiBase}/status`);
  const result = await response.json() as { data: {
    serve: { port: number } | null;
    lastBuild: { ok: boolean; outputDir: string } | null;
  } };
  return result.data;
}

if (selfCheckFile) void runSelfCheck(selfCheckFile);

async function runSelfCheck(resultFile: string): Promise<void> {
  const result: Record<string, unknown> = {};
  try {
    const deadline = Date.now() + 260_000;
    while (!checkResult && Date.now() < deadline) await Bun.sleep(200);
    result.uiLoaded = uiRequested;
    result.nightly = nightly?.edition;
    const frame = win.getFrame();
    result.windowFrame = frame;
    result.workArea = workArea;
    result.fitsDisplay = !!workArea && fitsWorkArea(frame, workArea);
    result.tutorialDir = checkedTutorial;
    result.console = checkResult ?? { ok: false, error: "No response from the console" };
    result.previewOpened = previewOpened;
    result.folderOpened = folderOpened;
    const { serve, lastBuild } = await apiStatus();
    result.previewStopped = !serve;
    result.build = lastBuild;
    result.homePageBuilt = lastBuild?.ok === true &&
      fs.existsSync(path.join(lastBuild.outputDir, "index.html")) &&
      fs.existsSync(path.join(lastBuild.outputDir, "sitemap.xml")) &&
      !fs.existsSync(path.join(lastBuild.outputDir, "_model")) &&
      !fs.existsSync(path.join(lastBuild.outputDir, "webette.config.ts"));
    if (checkedTutorial) {
      const journal = path.join(checkedTutorial, ".webette");
      result.privateModel = fs.existsSync(path.join(journal, "build/model/site.json")) &&
        !fs.readdirSync(journal).some(name => name.startsWith("preview-"));
    }
  } catch (error) {
    result.error = error instanceof Error ? error.message : String(error);
  }
  result.windowRequests = windowRequests;
  fs.writeFileSync(resultFile, JSON.stringify(result, null, 2));
  const deadline = Date.now() + 60_000;
  while (fs.existsSync(resultFile) && Date.now() < deadline) await Bun.sleep(250);
  Utils.quit();
}
