/**
 * Dev server (`serve`): serves the last successful render from its temporary folder.
 *
 * Private by default: it only answers this machine (127.0.0.1). Sharing
 * it with the local network is an explicit choice (`share`).
 */

import * as os from "node:os";
import * as path from "node:path";
import { lstat } from "node:fs/promises";
import { watch, type FSWatcher } from "node:fs";

import { getEnv } from "../config/env";
import { markPreview, PreviewUpdates } from "./live-reload";
import { createPreviewBuilder } from "./build";
import type { PreviewOptions } from "./build";
import { privateName } from "./build/public";
import { ReportedError, type Logger } from "../logging/logger";
import { resolveTemplatesRoots, templateLocation } from "./templates/engine";
import { siteEnvironment } from "../config/settings";
import { createSite } from "../config/site";
import { resolveTemplatesConfig } from "./templates/config";

export interface ServeOptions extends PreviewOptions {
  /** Also answer other devices on the local network (default: this machine only). */
  share?: boolean;
  /** Use 0 to let the OS choose a free port. */
  port?: number;
}

/** Addresses other devices can use to reach this machine. */
function networkAddresses(): string[] {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((address) => address?.family === "IPv4" && !address.internal)
    .map((address) => address!.address);
}

export interface ServeHandle {
  port: number;
  /** Stops the HTTP server and closes all file watchers. Idempotent. */
  stop(): Promise<void>;
}

/** Files in the model and hosting settings are local build data. */
async function previewResponse(
  req: Request,
  outputDir: string,
  updates: PreviewUpdates,
  interval: number,
  server: Bun.Server<unknown>
): Promise<Response> {
  const url = new URL(req.url);
  if (req.method !== "GET" && req.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }
  if (url.pathname === "/__webette-version") {
    const watch = url.searchParams.get("watch");
    if (watch !== null && req.method === "GET") {
      server.timeout(req, 0);
      return updates.check(watch, req.signal, interval);
    }
    return new Response(updates.version, { headers: { "Cache-Control": "no-store" } });
  }

  const stamp = updates.stamp;
  let pathname: string;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const parts = pathname.split("/").filter(Boolean);
  if (parts.some((part) => privateName(part) || /[\\:\0]|[. ]$/.test(part))) {
    return new Response("Not found", { status: 404 });
  }

  // Check each component, including an index or a 404 page added while serving.
  async function fileFor(names: string[]) {
    let file = outputDir;
    for (const name of ["", ...names]) {
      file = path.join(file, name);
      const info = await lstat(file).catch(() => undefined);
      if (!info || info.isSymbolicLink()) return;
      if (info.isFile()) return file === path.join(outputDir, ...names) ? file : undefined;
      if (!info.isDirectory()) return;
    }
    const index = path.join(file, "index.html");
    if (await lstat(index).then((s) => s.isFile(), () => false)) return index;
  }

  const file = await fileFor(parts);
  const target = file ?? await fileFor(["404.html"]);
  if (!target) return new Response("Not found", { status: 404 });
  const response = new Response(Bun.file(target), {
    status: file ? 200 : 404,
    headers: { "Cache-Control": "no-cache" },
  });
  return req.method === "GET" && target.endsWith(".html") ? markPreview(response, stamp) : response;
}

export async function serve(
  rootDir: string,
  options: ServeOptions,
  logger: Logger
): Promise<ServeHandle> {
  const scoped = logger.child("serve");
  const { env } = await getEnv();
  const site = await createSite(rootDir, scoped);
  const toolEnv = siteEnvironment(env, site);
  const { siteTemplatesRoot } = resolveTemplatesConfig(
    toolEnv.templates,
    site.config?.templates
  );
  const requestedPort = options.port ?? toolEnv.serve.port;
  if (!Number.isInteger(requestedPort) || requestedPort < 0 || requestedPort > 65535) {
    throw new Error("Invalid preview port");
  }
  if ((options.exportModel?.only ?? toolEnv.build.exportModel.only) || !(options.readContent ?? toolEnv.build.readContent)) {
    throw new Error("A preview needs HTML. Enable content reading and turn off model-only export.");
  }
  const published = path.join(rootDir, toolEnv.build.outputDirName);
  const { siteTemplatesRoot: templatesRoot } =
    await resolveTemplatesRoots({
      rootDir,
      templatesRoot: toolEnv.templates.root,
      siteTemplatesRoot,
      logger: scoped,
    });

  scoped.info("serve.initialBuild", { rootDir });

  const preview = await createPreviewBuilder(rootDir, options, logger);
  try {
    await preview.render();
    const updates = new PreviewUpdates();
    scoped.debug("serve.initialBuildDone", { version: updates.version });
    const outputDir = preview.outputDir;
    const server = Bun.serve({
      hostname: options.share ? "0.0.0.0" : "127.0.0.1",
      port: requestedPort,
      fetch: (req, server) => previewResponse(req, outputDir, updates, toolEnv.serve.liveReloadIntervalMs, server),
    });
    const port = server.port ?? requestedPort;

    const watchLogger = scoped.child("watch");
    const ignored = [published, path.join(rootDir, toolEnv.logging.dirName)].map((dir) =>
      path.resolve(dir)
    );
    let rebuildTimer: ReturnType<typeof setTimeout> | undefined;
    let running: Promise<void> | undefined;
    let pending = false;
    let stopped = false;

    async function rebuild() {
      // A save during a failed build matters too. Always process the last save.
      do {
        pending = false;
        try {
          await preview.render();
          updates.changed();
          watchLogger.info("serve.rebuildSuccess", { version: updates.version });
        } catch (error) {
          watchLogger.error("serve.rebuildError", {
            error: error instanceof Error ? error.message : String(error),
            ...templateLocation(error),
          });
        }
      } while (pending && !stopped);
    }

    function scheduleRebuild() {
      if (stopped) return;
      clearTimeout(rebuildTimer);
      rebuildTimer = setTimeout(() => {
        if (running) pending = true;
        else running = rebuild().finally(() => { running = undefined; });
      }, toolEnv.serve.watcherDebounceMs);
    }

    const watchPaths = [rootDir];
    const relative = path.relative(rootDir, templatesRoot);
    if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) {
      watchPaths.push(templatesRoot);
    }

    const watchers: FSWatcher[] = [];
    try {
      scoped.info("serve.listening", {
        url: `http://localhost:${port}`,
        port,
        rootDir,
      });
      if (options.share) {
        scoped.warn("serve.shared", {
          urls: networkAddresses()
            .map((address) => `http://${address}:${port}`)
            .join(", "),
        });
      }

      for (const watchPath of watchPaths) {
        const watcher = watch(watchPath, { recursive: true }, (eventType, filename) => {
          const full = path.resolve(watchPath, filename?.toString() ?? "");
          if (path.relative(path.dirname(published), full).startsWith(".webette-build-")) return;
          if (ignored.some((dir) => full === dir || full.startsWith(dir + path.sep))) return;
          watchLogger.debug("serve.watchEvent", { eventType, filename, base: watchPath });
          scheduleRebuild();
        });
        watcher.on("error", (error) => watchLogger.error("serve.watchError", { error: String(error) }));
        watchers.push(watcher);
      }
      watchLogger.debug("serve.watchReady", { rootDir, templatesRoot });
      scoped.info("serve.stopHint");
    } catch (error) {
      stopped = true;
      clearTimeout(rebuildTimer);
      for (const watcher of watchers) watcher.close();
      updates.close();
      await server.stop(true);
      throw error;
    }

    let closing: Promise<void> | undefined;
    return {
      port,
      stop() {
        if (closing) return closing;
        stopped = true;
        clearTimeout(rebuildTimer);
        for (const watcher of watchers) watcher.close();
        updates.close();
        // Let pending version checks finish, without waiting on paused media downloads.
        const force = setTimeout(() => void server.stop(true), 250);
        const drained = server.stop().finally(() => clearTimeout(force));
        closing = Promise.all([drained, running]).finally(preview.clear).then(() => {
          scoped.info("serve.stopped", { port });
        });
        return closing;
      },
    };
  } catch (error) {
    await preview.clear();
    const message = error instanceof Error ? error.message : String(error);
    const inUse = (error as NodeJS.ErrnoException).code === "EADDRINUSE" ||
      /EADDRINUSE|Is port \d+ in use/.test(message);
    scoped.error(inUse ? "serve.portInUse" : "serve.startFailed", {
      port: requestedPort,
      error: message,
      ...templateLocation(error),
    });
    if (inUse) throw new ReportedError(message, { kind: "busyPort", port: requestedPort }, { cause: error });
    throw error;
  }
}
