#!/usr/bin/env bun

/**
 * Webette CLI entrypoint (`build` / `serve`).
 */

import { parseArgs as parseOptions } from "node:util";
import { stat } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "./core/build";
import { serve } from "./core/serve";
import { startApiServer } from "./core/api";
import { createProjectLogger, Logger, ReportedError } from "./logging/logger";
import { getEnv, resolveLocale } from "./config/env";
import { t, type Locale } from "./logging/i18n";
import { loadVersion } from "./version";

const supportsCliColor =
  typeof process !== "undefined" && Boolean(process.stdout?.isTTY);

function clr(ansi: string, text: string): string {
  return supportsCliColor ? `\x1b[${ansi}m${text}\x1b[0m` : text;
}

const MASCOT = `
                                      ▀▀▀▀▀▀
                                ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
                            ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
                          ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
                        ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
              ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
            ▀▀          ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
          ▀▀          ▀▀  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
  ▀▀▀▀▀▀▀▀▀▀          ▀▀  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
          ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
        ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
        ▀▀    ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
      ▀▀▀▀▀▀  ▀▀▀▀▀▀▀▀    ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
      ▀▀▀▀    ▀▀▀▀▀▀▀▀▀▀  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
      ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀    ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
      ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
      ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
        ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
          ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
            ▀▀▀▀  ▀▀▀▀      ▀▀▀▀  ▀▀▀▀  ▀▀▀▀  ▀▀▀▀▀▀
            ▀▀▀▀  ▀▀▀▀      ▀▀▀▀  ▀▀▀▀  ▀▀▀▀  ▀▀▀▀
            ▀▀    ▀▀        ▀▀    ▀▀      ▀▀    ▀▀`;

function readOptions(args: string[], locale: Locale) {
  try {
    return parseOptions({
      args,
      allowPositionals: true,
      options: {
        verbose: { type: "boolean", short: "v" },
        help: { type: "boolean", short: "h" },
        version: { type: "boolean" },
        port: { type: "string" },
        share: { type: "boolean" },
        "export-model-only": { type: "boolean" },
        "skip-content": { type: "boolean" },
        "include-drafts": { type: "boolean" },
        "no-include-drafts": { type: "boolean" },
      },
    });
  } catch (error) {
    // parseArgs provides an error code but no separate field for the flag.
    if (!(error instanceof Error) || !("code" in error)) throw error;
    const option = /['"](--?[\w-]+)/.exec(error.message)?.[1];
    if (!option) throw error;
    if (error.code === "ERR_PARSE_ARGS_INVALID_OPTION_VALUE" && option === "--port") {
      throw new Error(t(locale, "cli.missingPort"));
    }
    throw new Error(t(locale, "cli.badFlag", { option }));
  }
}

function parseArgs(args: string[], locale: Locale) {
  const { values, positionals } = readOptions(args, locale);
  const [command, sitePath] = positionals;
  if (values.version) return { command: "version" } as const;
  if (values.help || !command || command === "help") return { command: "help" } as const;

  if (command !== "build" && command !== "serve" && command !== "api") {
    throw new Error(t(locale, "cli.unknownCommand", { command }));
  }
  if (positionals.length > (command === "api" ? 1 : 2)) {
    throw new Error(t(locale, "cli.extraArgument", { name: positionals.at(-1) }));
  }
  const port = values.port === undefined ? undefined : Number(values.port);
  if (values.port !== undefined && (!/^\d+$/.test(values.port) || Number(values.port) > 65535)) {
    throw new Error(t(locale, "cli.invalidPort"));
  }
  const invalidOptions = command === "serve" ? ["export-model-only", "skip-content"]
    : ["share", "include-drafts", "no-include-drafts",
      ...(command === "build" ? ["port"] : ["skip-content", "export-model-only"])];
  for (const name of invalidOptions) {
    if (name in values) throw new Error(t(locale, "cli.invalidOption", { name, command }));
  }
  if (values["include-drafts"] && values["no-include-drafts"]) {
    throw new Error(t(locale, "cli.conflictingDrafts"));
  }
  const options = {
    verbose: values.verbose ?? false,
    exportModel: values["export-model-only"] ? { only: true } : undefined,
    readContent: values["skip-content"] ? false : undefined,
    includeDrafts: values["no-include-drafts"] ? false : values["include-drafts"],
    share: values.share,
    port,
  };
  return { command, sitePath, options } as const;
}

function printHelp(locale: Locale, version: string): void {
  const name = clr("1;91", "webette");    // bold + bright red (accent)
  const ver  = clr("90", `v${version}`); // dim gray

  console.log(clr("2;32", MASCOT));
  console.log(`                           ${name}  ${ver}`);
  console.log();
  console.log(`  ${clr("2", t(locale, "cli.tagline"))}`);
  console.log();
  console.log(clr("1", t(locale, "cli.help.usage")));
  console.log(clr("90", t(locale, "cli.help.folderHint")));
  console.log();
  console.log(clr("1", t(locale, "cli.help.commands")));
  console.log(clr("32", t(locale, "cli.help.build")));
  console.log(clr("32", t(locale, "cli.help.serve")));
  console.log(clr("32", t(locale, "cli.help.api")));
  console.log(clr("32", t(locale, "cli.help.help")));
  console.log();
  console.log(clr("1", t(locale, "cli.help.options")));
  console.log(clr("33", t(locale, "cli.help.verbose")));
  console.log(clr("33", t(locale, "cli.help.exportModelOnly")));
  console.log(clr("33", t(locale, "cli.help.skipContent")));
  console.log(clr("33", t(locale, "cli.help.includeDrafts")));
  console.log(clr("33", t(locale, "cli.help.noIncludeDrafts")));
  console.log(clr("33", t(locale, "cli.help.share")));
  console.log(clr("33", t(locale, "cli.help.port")));
  console.log(clr("33", t(locale, "cli.help.version")));
  console.log();
}

// Let a save finish and remove its temporary files before exiting the CLI.
async function untilStopped(start: Promise<{ stop(): Promise<void> }>) {
  let finish: () => void;
  const stopped = new Promise<void>(resolve => { finish = resolve; });
  const close = () => finish();
  process.on("SIGINT", close);
  process.on("SIGTERM", close);
  try {
    const handle = await start;
    await stopped;
    await handle.stop();
  } finally {
    process.off("SIGINT", close);
    process.off("SIGTERM", close);
  }
}

async function main() {
  // Resolve locale before any output so all user-visible strings are in the right language.
  const { env: toolEnv, warnings: envWarnings } = await getEnv();
  const locale = resolveLocale(toolEnv);

  const { command, sitePath, options } = parseArgs(Bun.argv.slice(2), locale);
  if (command === "version") {
    console.log(`webette v${loadVersion()}`);
    return;
  }
  if (command === "help") {
    printHelp(locale, loadVersion());
    return;
  }

  if (command === "api") {
    // Console-only logger: the API has no site of its own; each piloted
    // site gets its own project logger (writing to its .webette/).
    const apiLogger = new Logger({
      scope: "webette.cli.api",
      locale,
      minLevel: options.verbose ? "debug" : toolEnv.logging.level,
      compact: !options.verbose,
    });
    for (const w of envWarnings) {
      apiLogger.warn(w.key, w.params);
    }
    try {
      await untilStopped(startApiServer(
        { port: options.port, verbose: options.verbose },
        apiLogger
      ));
    } catch (error) {
      apiLogger.error("error.unexpected", {
        error: error instanceof Error ? error.message : String(error),
      });
      process.exitCode = 1;
    }
    return;
  }

  const rootDir = resolve(sitePath ?? process.cwd());
  const directory = await stat(rootDir).catch(() => undefined);
  if (!directory?.isDirectory()) throw new Error(t(locale, "cli.missingFolder", { rootDir }));

  const logger = await createProjectLogger(
    rootDir,
    `webette.cli.${command}`,
    options.verbose,
    toolEnv
  );
  for (const w of envWarnings) {
    logger.warn(w.key, w.params);
  }

  try {
    switch (command) {
      case "build":
        await build(rootDir, options, logger);
        break;

      case "serve":
        await untilStopped(serve(rootDir, options, logger));
        break;

    }
  } catch (error) {
    if (!(error instanceof ReportedError)) {
      logger.error("error.unexpected", { error: error instanceof Error ? error.message : String(error) });
    }
    process.exitCode = 1;
  }
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
