/**
 * Browser preview of the desktop app UI.
 *
 *   bun run preview:app [--host <address>] [--port <n>]
 *
 * Serves `src/web` to a plain browser and answers the requests the UI
 * normally sends to the Electrobun main process, with the real engine
 * API running in this process. It exists for machines without a desktop
 * session and for remote previews; it is a dev tool, never shipped.
 *
 * The UI bundle is rebuilt on every page load, so a refresh shows the
 * current sources. The only difference with the desktop bundle is the
 * host module: `./host` resolves to `host.preview.ts`.
 *
 * Binds to 127.0.0.1 unless told otherwise. Anyone who can reach this
 * server can build and serve folders of this machine through the engine
 * API: only pass `--host` on a network you trust. With `--host`, served
 * sites are shared on the network too, so the remote browser can open
 * them.
 */

import { hasTutorial, openTutorial, previousTutorials } from "../shared/tutorial";
import { audioSettings } from "../shared/audio-settings";
import { saveCopy } from "../shared/site-copy";
import { rememberFolder } from "../shared/recent-folders";
import { cartridgeSlot } from "../shared/cartridge";
import { siteGuide } from "../shared/site-guide";
import { engineBridge, isConsoleRequest } from "../shared/engine-bridge";
import type { HostRequests } from "../web/host-types";
import * as path from "node:path";
import type { BunPlugin } from "bun";
import { startApiServer, Logger } from "webette";
import { normalizeLocale, type Locale } from "../shared/locale";

const DEFAULT_PREVIEW_PORT = 4178;

const webDir = path.resolve(import.meta.dir, "../web");
const tutorialRoot = path.resolve(import.meta.dir, "../..");

function readOption(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index === -1 ? undefined : process.argv[index + 1];
}

const hostname = readOption("host") ?? "127.0.0.1";
const shared = hostname !== "127.0.0.1" && hostname !== "localhost";
const port = Number(readOption("port") ?? DEFAULT_PREVIEW_PORT);

// ── Engine API (in-process, like the desktop app) ───────────────

const logger = new Logger({
  scope: "webette.preview",
  locale: "en",
  minLevel: "info",
  compact: true,
});

const api = await startApiServer({ port: 0 }, logger);
const apiBase = `http://127.0.0.1:${api.port}`;

// ── App state ───────────────────────────────────────────────────
// Kept in memory: a preview starts fresh every time and never touches
// the desktop app's saved state.

let recentFolders: string[] = [];
let audio = audioSettings();
let locale: Locale | null = null;

const bridge = engineBridge(apiBase, shared);

// ── Host requests ───────────────────────────────────────────────
// Only the requests that need this machine land here; the rest is
// answered in the browser by `host.preview.ts`.

const slot = cartridgeSlot();
const hostRequests: Record<string, (params: unknown) => unknown> = {
  apiFetch: params => bridge.apiFetch(params as HostRequests["apiFetch"]["params"]),
  getBootstrap: () => ({
    events: bridge.events,
    hosting: shared ? "off" : "copy",
    hasTutorial: hasTutorial(tutorialRoot),
    previousTutorials: shared ? {} : previousTutorials(tutorialRoot),
    recentFolders,
    audio,
    locale,
  }),
  openTutorial: params => {
    const { locale } = params as HostRequests["openTutorial"]["params"];
    return openTutorial(tutorialRoot, normalizeLocale(locale));
  },
  // Only a local preview can substitute typed paths for native file dialogs.
  prepareCopy: (params) => {
    const { root, parent } = params as HostRequests["prepareCopy"]["params"];
    return shared || !parent ? null : saveCopy(root, parent, logger);
  },
  insertStarter: (params) => shared ? null : slot.insert((params as { archive: string }).archive),
  siteGuide: params => shared ? [] : siteGuide(params as HostRequests["siteGuide"]["params"]),
  createFromStarter: (params) => {
    if (shared) return null;
    const { parent, name, token, trusted } = params as HostRequests["createFromStarter"]["params"];
    return parent ? slot.create(parent, name, token, trusted) : null;
  },
  ejectStarter: () => {
    slot.eject();
    return true;
  },
  rememberRecentFolder: (params) => {
    const folder = (params as { path: string }).path;
    recentFolders = rememberFolder(recentFolders, folder);
    return { folders: recentFolders };
  },
  setAudio: (params) => {
    audio = audioSettings(params);
    return audio;
  },
  setLocale: (params) => {
    locale = normalizeLocale((params as { locale: string }).locale);
    return locale;
  },
};

// ── UI bundle ───────────────────────────────────────────────────

const usePreviewHost: BunPlugin = {
  name: "webette-preview-host",
  setup(build) {
    build.onResolve({ filter: /^\.\/host$/ }, () => ({
      path: path.join(webDir, "host.preview.ts"),
    }));
  },
};

async function bundleUi(): Promise<Response> {
  const result = await Bun.build({
    entrypoints: [path.join(webDir, "index.ts")],
    target: "browser",
    plugins: [usePreviewHost],
    throw: false,
  });
  const output = result.outputs[0];
  if (!result.success || !output) {
    const details = result.logs.map((log) => String(log)).join("\n");
    console.error(details);
    // Surface the failure where the developer is looking: the page.
    return new Response(
      `document.body.textContent = ${JSON.stringify(`UI bundle failed:\n${details}`)};`,
      { headers: { "Content-Type": "text/javascript" } }
    );
  }
  return new Response(output, {
    headers: { "Content-Type": "text/javascript", "Cache-Control": "no-store" },
  });
}

// ── HTTP server ─────────────────────────────────────────────────

const server = Bun.serve({
  hostname,
  port,
  // Builds and serve startups can be slow on big sites.
  idleTimeout: 255,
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

    if (pathname.startsWith("/__host/")) {
      if (!isConsoleRequest(req, shared) || req.headers.get("content-type") !== "application/json") {
        return new Response("Forbidden", { status: 403 });
      }
      const name = pathname.slice("/__host/".length);
      const handler = hostRequests[name];
      if (!Object.hasOwn(hostRequests, name) || !handler || req.method !== "POST") {
        return new Response("Unknown host request", { status: 404 });
      }
      return Response.json(await handler(await req.json()));
    }

    if (pathname === "/") return Response.redirect("/index.html");
    if (pathname === "/index.js") return bundleUi();

    const target = path.normalize(path.join(webDir, pathname));
    if (!target.startsWith(webDir + path.sep)) {
      return new Response("Forbidden", { status: 403 });
    }
    const file = Bun.file(target);
    if (!(await file.exists())) {
      return new Response("Not found", { status: 404 });
    }
    return new Response(file, { headers: { "Cache-Control": "no-store" } });
  },
});

console.log(`webette app preview: http://${server.hostname}:${server.port}/`);
console.log("Add ?frameless=1 to see the frameless (Windows and macOS) layout.");

process.on("SIGINT", () => {
  server.stop(true);
  void api.stop().finally(() => process.exit(0));
});
