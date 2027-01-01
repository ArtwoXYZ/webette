/**
 * Local control API (`webette api`): lets external interfaces (desktop app,
 * scripts) drive the engine over HTTP — build, serve lifecycle, status, logs.
 *
 * Single active site at a time; binds to 127.0.0.1 only, and refuses
 * requests sent by web pages (see `isLocalCaller`).
 * Endpoints are described in docs/local-api.md.
 */

import * as path from "node:path";
import { existsSync, statSync } from "node:fs";
import { templateLocation } from "./templates/engine";
import { checkLocalPath } from "../utils/fs";

import { editSettings, SettingsChanged } from "../config/settings";
import { loadConfigFile } from "../config/site";
import { getEnv } from "../config/env";
import { build, type BuildOptions, type BuildReport, type BuildResult } from "./build";
import { serve, type ServeHandle, type ServeOptions } from "./serve";
import { createProjectLogger, ReportedError, type Logger } from "../logging/logger";
import { loadVersion } from "../version";

export const DEFAULT_API_PORT = 4177;

export interface ApiServerOptions {
  port?: number;
  verbose?: boolean;
}

export interface ApiHandle {
  port: number;
  stop(): Promise<void>;
}

export type SiteProblem = ReportedError["problem"] | { kind: "template"; template: string; line?: number };

function siteProblem(error: unknown): SiteProblem | undefined {
  if (error instanceof ReportedError) return error.problem;
  const { template, line } = templateLocation(error);
  if (template) return { kind: "template", template, line };
}

export type BuildSummary = {
  at: string;
  durationMs: number;
  errors: string[];
} & ({ ok: true; report: BuildReport; outputDir: string | null; exportDir: string } | { ok: false; problem?: SiteProblem });

interface ApiState {
  activeSite: string | null;
  // Size of the active site's log file when the site became active: log
  // streams opened earlier start there, so they skip the previous runs.
  logStart: number;
  serve: { handle: ServeHandle; port: number } | null;
  lastBuild: BuildSummary | null;
}

// ── JSON response helpers ───────────────────────────────────────

/**
 * Stable machine-readable error codes: clients match on `code` and
 * localize themselves; `error` is an English debug/fallback message.
 */
export type ApiErrorCode =
  | "invalid_options"
  | "invalid_settings"
  | "settings_changed"
  | "invalid_json_body"
  | "missing_root_dir"
  | "invalid_root_dir"
  | "invalid_cursor"
  | "build_already_running"
  | "serve_already_running"
  | "build_running"
  | "other_site_active"
  | "no_serve_running"
  | "no_active_site"
  | "serve_start_failed"
  | "unknown_route"
  | "forbidden_caller"
  | "internal_error";

function ok(data: unknown, status = 200): Response {
  return Response.json({ ok: true, data }, { status });
}

function fail(code: ApiErrorCode, error: string, status: number, problem?: SiteProblem): Response {
  return Response.json({ ok: false, code, error, problem }, { status });
}

// ── Caller check ────────────────────────────────────────────────

/**
 * Binding to 127.0.0.1 keeps other machines out, but not the web pages
 * open in a browser on this one: any site could post to this port and
 * build or serve a folder. Browsers announce themselves with an `Origin`
 * header on such requests, and reach the API under another `Host` when
 * a domain is pointed at 127.0.0.1; local programs do neither.
 */
export function isLocalCaller(req: Request): boolean {
  if (req.headers.has("origin") || ["cross-site", "same-site"].includes(req.headers.get("sec-fetch-site") ?? "")) return false;
  const host = req.headers.get("host") ?? "";
  const hostname = host.startsWith("[")
    ? host.slice(0, host.indexOf("]") + 1)
    : host.split(":")[0];
  return hostname === "127.0.0.1" || hostname === "localhost" || hostname === "[::1]";
}

// ── Request body parsing ────────────────────────────────────────

interface SiteRequestBody {
  edit?: unknown;
  rootDir: string;
  options?: Partial<BuildOptions & ServeOptions>;
}

function validOptions(options: unknown, preview: boolean): options is SiteRequestBody["options"] {
  if (options === undefined) return true;
  if (!options || typeof options !== "object" || Array.isArray(options)) return false;
  const flags = ["verbose", "prettyPrint", "generateIndex", "protectAssets", "writeHtaccess", "writeNginxSample"];
  flags.push(...(preview ? ["share", "includeDrafts"] : ["readContent"]));
  return Object.entries(options).every(([key, value]) => {
    if (flags.includes(key)) return typeof value === "boolean";
    if (preview && key === "port") {
      return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 65535;
    }
    return !preview && key === "exportModel" && value && typeof value === "object" &&
      Object.keys(value).length === 1 && typeof value.only === "boolean";
  });
}

async function readSiteBody(
  req: Request
): Promise<{ body: SiteRequestBody } | { error: Response }> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return { error: fail("invalid_json_body", "Invalid JSON body.", 400) };
  }

  const rootDir = (raw as { rootDir?: unknown })?.rootDir;
  if (typeof rootDir !== "string" || rootDir.trim() === "") {
    return { error: fail("missing_root_dir", 'Body must include a "rootDir" string.', 400) };
  }

  const resolved = path.resolve(rootDir);
  if (resolved.includes("\0") || !existsSync(resolved) || !statSync(resolved).isDirectory()) {
    return { error: fail("invalid_root_dir", `rootDir is not a directory: ${resolved}`, 400) };
  }

  const options = (raw as { options?: unknown })?.options;
  if (!validOptions(options, new URL(req.url).pathname === "/serve")) {
    return { error: fail("invalid_options", "Check the option names and values for this command.", 400) };
  }
  return { body: { rootDir: resolved, options, edit: (raw as SiteRequestBody).edit } };
}

// ── Log reading (incremental, byte-offset cursor) ───────────────

interface LogChunk {
  // Each entry comes with the cursor that points right after it.
  lines: { entry: unknown; cursor: number }[];
  cursor: number;
  reset: boolean;
}

async function readLogsSince(rootDir: string, logFile: string, cursor: number): Promise<LogChunk> {
  const info = await checkLocalPath(rootDir, logFile).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error;
    return undefined;
  });
  if (!info) return { lines: [], cursor: 0, reset: cursor !== 0 };
  if (!info.isFile()) throw new Error("The project log is not a file.");
  const size = info.size;
  const logPath = path.join(rootDir, logFile);

  let from = Math.max(0, cursor);
  let reset = false;
  if (from > size) {
    // File was recreated or truncated (new build): restart from the top.
    from = 0;
    reset = true;
  }
  if (from === size) {
    return { lines: [], cursor: size, reset };
  }

  const buf = Buffer.from(await Bun.file(logPath).slice(from, size).arrayBuffer());
  const lines: LogChunk["lines"] = [];
  let lineStart = 0;
  // Only consume complete lines; a partial trailing line stays for next read.
  for (;;) {
    const newline = buf.indexOf(0x0a, lineStart);
    if (newline === -1) break;
    const line = buf.subarray(lineStart, newline).toString("utf8");
    lineStart = newline + 1;
    if (line.trim() === "") continue;
    let entry: unknown;
    try {
      entry = JSON.parse(line);
    } catch {
      entry = { raw: line };
    }
    lines.push({ entry, cursor: from + lineStart });
  }

  return { lines, cursor: from + lineStart, reset };
}

function logSize(logPath: string): number {
  try {
    return statSync(logPath).size;
  } catch {
    return 0;
  }
}

function parseCursor(raw: string): number | null {
  const cursor = Number(raw);
  return /^\d+$/.test(raw) && Number.isSafeInteger(cursor) ? cursor : null;
}

// ── Log stream (server-sent events) ─────────────────────────────

// The log file is the source of truth: the stream tails it, so it carries
// the same entries and the same cursors as GET /logs.
const LOG_STREAM_INTERVAL_MS = 250;

function sseEvent(event: string, data: unknown, id?: number): string {
  const idLine = id === undefined ? "" : `id: ${id}\n`;
  return `${idLine}event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

// ── API server ──────────────────────────────────────────────────

export async function startApiServer(
  options: ApiServerOptions,
  logger: Logger
): Promise<ApiHandle> {
  const scoped = logger.child("api");
  const { env: toolEnv } = await getEnv();
  const port = options.port ?? DEFAULT_API_PORT;
  const verbose = options.verbose ?? false;

  const state: ApiState = {
    activeSite: null,
    logStart: 0,
    serve: null,
    lastBuild: null,
  };

  const siteLogger = (rootDir: string, command: string) =>
    createProjectLogger(rootDir, `webette.api.${command}`, verbose, toolEnv);

  const logFile = path.join(toolEnv.logging.dirName, "logs.jsonl");
  const logPathFor = (rootDir: string) => path.join(rootDir, logFile);

  function activateSite(rootDir: string) {
    if (state.activeSite === rootDir) return;
    state.logStart = logSize(logPathFor(rootDir));
    state.activeSite = rootDir;
    state.lastBuild = null;
  }

  // Open log streams, so stop() can end them.
  const logStreams = new Set<() => void>();

  async function handleStatus(): Promise<Response> {
    return ok({
      version: loadVersion(),
      activeSite: state.activeSite,
      serve: state.serve ? { port: state.serve.port } : null,
      lastBuild: state.lastBuild,
    });
  }

  async function handleSettings(req: Request) {
    const parsed = await readSiteBody(req);
    if ("error" in parsed) return parsed.error;
    const { rootDir, edit } = parsed.body;
    if (state.serve && state.activeSite !== rootDir) {
      return fail("other_site_active", "Stop the other preview first.", 409);
    }
    try {
      const config = await loadConfigFile(rootDir, scoped);
      return ok(await editSettings(rootDir, config, toolEnv, edit));
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      if (error instanceof SettingsChanged) return fail("settings_changed", reason, 409);
      return fail("invalid_settings", reason, 400);
    }
  }

  async function handleBuild(req: Request): Promise<Response> {
    const parsed = await readSiteBody(req);
    if ("error" in parsed) return parsed.error;
    const { rootDir, options: buildOptions } = parsed.body;

    if (state.serve) {
      return state.activeSite === rootDir
        ? fail(
          "serve_already_running",
          "Stop the preview with POST /stop before building.",
          409
        )
        : fail(
          "other_site_active",
          `Another site is active (${state.activeSite}). POST /stop first.`,
          409
        );
    }

    activateSite(rootDir);
    const startedAt = performance.now();
    const at = new Date().toISOString();
    const errors: string[] = [];
    let problem: SiteProblem | undefined;
    let result: BuildResult | undefined;

    let logger: Logger | undefined;
    try {
      logger = await siteLogger(rootDir, "build");
      result = await build(rootDir, { verbose, ...buildOptions }, logger);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
      problem = siteProblem(error);
      if (!(error instanceof ReportedError)) {
        logger?.error("build.failed", { error: errors[0], ...templateLocation(error) });
      }
    }

    const summary: BuildSummary = {
      at,
      ...(result ? {
        ok: true,
        outputDir: result.outputDir, exportDir: result.exportDir,
        report: { pages: result.pages, draftsSkipped: result.draftsSkipped },
      } : { ok: false, problem }),
      durationMs: Math.round(performance.now() - startedAt),
      errors,
    };
    state.lastBuild = summary;
    return ok(summary);
  }

  async function handleServe(req: Request): Promise<Response> {
    const parsed = await readSiteBody(req);
    if ("error" in parsed) return parsed.error;
    const { rootDir, options: serveOptions } = parsed.body;

    if (state.serve) {
      return fail(
        "serve_already_running",
        `A serve is already running on port ${state.serve.port} for ${state.activeSite}. POST /stop first.`,
        409
      );
    }

    // Active before the first build, so its logs can be followed as they come.
    activateSite(rootDir);
    let logger: Logger | undefined;
    try {
      logger = await siteLogger(rootDir, "serve");
      const handle = await serve(rootDir, { verbose, ...serveOptions }, logger);
      state.serve = { handle, port: handle.port };
      return ok({ port: handle.port, rootDir });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const problem = siteProblem(error);
      if (problem?.kind === "template") {
        logger?.error("build.failed", { error: message, ...templateLocation(error) });
      }
      return fail("serve_start_failed", message, 500, problem);
    }
  }

  async function handleStop(): Promise<Response> {
    if (!state.serve) {
      return fail("no_serve_running", "No serve is currently running.", 409);
    }
    const { handle, port: servePort } = state.serve;
    await handle.stop();
    state.serve = null;
    return ok({ stopped: true, port: servePort });
  }

  async function handleLogs(url: URL): Promise<Response> {
    if (!state.activeSite) {
      return fail("no_active_site", "No active site yet; POST /build or /serve first.", 409);
    }
    const since = parseCursor(url.searchParams.get("since") ?? "0");
    if (since === null) {
      return fail("invalid_cursor", '"since" must be a non-negative integer (byte offset).', 400);
    }

    const { lines, cursor, reset } = await readLogsSince(state.activeSite, logFile, since);
    return ok({ entries: lines.map((line) => line.entry), cursor, reset });
  }

  function handleLogStream(req: Request, url: URL): Response {
    // EventSource sends back the last id it received when it reconnects.
    const sinceRaw = url.searchParams.get("since") ?? req.headers.get("last-event-id");
    const since = sinceRaw === null ? null : parseCursor(sinceRaw);
    if (sinceRaw !== null && since === null) {
      return fail("invalid_cursor", '"since" must be a non-negative integer (byte offset).', 400);
    }

    // Without a cursor, only what is written from now on is sent.
    let site = state.activeSite;
    let cursor = since ?? (site ? logSize(logPathFor(site)) : 0);
    let reading = false;
    let close = () => {};
    const encoder = new TextEncoder();

    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        const send = (text: string) => controller.enqueue(encoder.encode(text));

        const tick = async () => {
          if (reading) return;
          reading = true;
          try {
            if (state.activeSite !== site) {
              const first = site === null;
              site = state.activeSite;
              cursor = state.logStart;
              if (!first) send(sseEvent("reset", { site }));
            }
            if (!site) return;
            const chunk = await readLogsSince(site, logFile, cursor);
            if (site !== state.activeSite || !logStreams.has(close)) return;
            if (chunk.reset) send(sseEvent("reset", { site }));
            for (const line of chunk.lines) {
              send(sseEvent("log", line.entry, line.cursor));
            }
            cursor = chunk.cursor;
          } catch (error) {
            if (logStreams.has(close)) {
              scoped.error("api.logReadFailed", { error: String(error) });
              send(sseEvent("unavailable", { site }));
              close();
            }
          } finally {
            reading = false;
          }
        };

        const timer = setInterval(tick, LOG_STREAM_INTERVAL_MS);
        close = () => {
          clearInterval(timer);
          if (!logStreams.delete(close)) return;
          req.signal.removeEventListener("abort", close);
          try {
            controller.close();
          } catch {
            // Already closed by the client.
          }
        };
        logStreams.add(close);
        req.signal.addEventListener("abort", close);

        // A first comment line makes the response start right away.
        send(": webette logs\n\n");
        void tick();
      },
      cancel() {
        close();
      },
    });

    return new Response(body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
      },
    });
  }

  // Reserve the writer before awaiting config, the first render or watcher shutdown.
  let writer: Promise<Response> | undefined;
  let closing: Promise<void> | undefined;
  async function write(route: string, operation: () => Promise<Response>) {
    if (closing) return fail("internal_error", "The API is stopping.", 503);
    if (writer) {
      return fail(route === "POST /build" ? "build_already_running" : "build_running",
        "Another operation is in progress. Try again when it finishes.", 409);
    }
    writer = operation();
    try {
      return await writer;
    } finally {
      writer = undefined;
    }
  }

  const server = Bun.serve({
    hostname: "127.0.0.1",
    port,
    // Synchronous builds can be slow on large sites; avoid idle disconnects.
    idleTimeout: 255,
    async fetch(req, server) {
      const url = new URL(req.url);
      const route = `${req.method} ${url.pathname}`;

      if (!isLocalCaller(req)) {
        scoped.warn("api.forbiddenCaller", {
          method: req.method,
          path: url.pathname,
          origin: req.headers.get("origin") ?? req.headers.get("host") ?? "?",
        });
        return fail(
          "forbidden_caller",
          "This API only answers programs running on this machine.",
          403
        );
      }

      let response: Response;
      try {
        switch (route) {
          case "GET /status":
            response = await handleStatus();
            break;
          case "POST /settings":
            response = await write(route, () => handleSettings(req));
            break;
          case "POST /build":
            response = await write(route, () => handleBuild(req));
            break;
          case "POST /serve":
            response = await write(route, () => handleServe(req));
            break;
          case "POST /stop":
            response = await write(route, handleStop);
            break;
          case "GET /logs":
            response = await handleLogs(url);
            break;
          case "GET /logs/stream":
            // A stream stays open as long as the client listens.
            server.timeout(req, 0);
            response = handleLogStream(req, url);
            break;
          default:
            response = fail("unknown_route", `Unknown route: ${route}`, 404);
            break;
        }
      } catch (error) {
        response = fail(
          "internal_error",
          error instanceof Error ? error.message : String(error),
          500
        );
      }

      scoped.debug("api.request", {
        method: req.method,
        path: url.pathname,
        status: response.status,
      });
      return response;
    },
  });

  const boundPort = server.port ?? port;

  scoped.info("api.listening", {
    url: `http://127.0.0.1:${boundPort}`,
    port: boundPort,
  });

  async function shutdown() {
    for (const close of [...logStreams]) close();
    const stopped = server.stop(true);
    await writer?.catch(() => undefined);
    await state.serve?.handle.stop();
    state.serve = null;
    await stopped;
    scoped.info("api.stopped", { port: boundPort });
  }

  return {
    port: boundPort,
    stop: () => closing ??= shutdown(),
  };
}
