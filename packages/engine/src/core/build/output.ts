/** Prepare an output next to the live site. Keep the last complete build until rendering succeeds. */
import { lstat, mkdir, mkdtemp, readdir, rename } from "node:fs/promises";
import * as path from "node:path";
import { t } from "../../logging/i18n";
import { publishFiles } from "./utils/prune";
import { checkLocalPath, removeEmptyDirectories, rmWithRetries } from "../../utils/fs";
import { checkOutputName } from "../../utils/path";
import type { BuildConfig } from "./types";

function contains(parent: string, child: string) {
  const relative = path.relative(parent, child);
  return relative !== ".." && !relative.startsWith(".." + path.sep) && !path.isAbsolute(relative);
}

async function validateOutput(config: BuildConfig, temporary: boolean) {
  const { rootDir, outputDir, site, toolEnv, scoped, locale } = config;
  const logs = path.join(rootDir, toolEnv.logging.dirName);
  const templates = path.resolve(rootDir, config.siteTemplatesRoot ?? toolEnv.templates.root);
  const name = toolEnv.build.outputDirName;
  checkOutputName(name);
  if ([logs, templates].some(dir => contains(outputDir, dir) || contains(dir, outputDir))) {
    throw new Error(`The output folder must be separate from templates and logs: ${outputDir}`);
  }
  if (config.templatesAssets) checkOutputName(config.assetsBaseRelative ?? "");
  for (const media of [site.config?.images, site.config?.video, site.config?.audio]) {
    if (media?.outputDir !== undefined) checkOutputName(media.outputDir);
  }
  const existing = await checkLocalPath(rootDir, name);
  if (!existing || temporary) return;
  if (!existing.isDirectory()) {
    scoped.error("build.outputNotDirectory", { outputDir });
    throw new Error(t(locale, "build.outputNotDirectory", { outputDir }));
  }
  if (config.overwrite === "none") {
    scoped.error("build.overwriteDenied", { outputDir });
    throw new Error(t(locale, "build.overwriteDenied", { outputDir }));
  }
  // An incremental build can write to existing directories and files.
  if (config.overwrite === "replace-files" && !config.exportModel.only) {
    await checkExistingFiles(outputDir);
  }
}

async function checkExistingFiles(dir: string): Promise<void> {
  for (const file of await readdir(dir, { withFileTypes: true })) {
    const target = path.join(dir, file.name);
    if (file.isSymbolicLink()) throw new Error(`Remove the symbolic link in the output: ${target}`);
    if (file.isDirectory()) await checkExistingFiles(target);
  }
}

export async function withBuildOutput<T>(
  config: BuildConfig,
  render: (working: BuildConfig) => Promise<T>,
  { temporary = false } = {},
): Promise<T> {
  await validateOutput(config, temporary);
  const only = config.exportModel.only;

  const destination = only ? config.exportModel.dir : config.outputDir;
  const parent = path.dirname(config.outputDir);
  await mkdir(parent, { recursive: true });
  const temp = await mkdtemp(path.join(parent, ".webette-build-"));
  const outputDir = path.join(temp, "output");
  const modelDir = path.join(outputDir, "_model");
  const backup = path.join(temp, "previous");
  let keepBackup = false;
  try {
    await mkdir(outputDir);
    const { toolEnv } = config;
    const result = await render({
      ...config,
      outputDir,
      exportModel: { dir: modelDir, only },
      toolEnv: {
        ...toolEnv,
        build: { ...toolEnv.build, outputDirName: path.relative(config.rootDir, outputDir) },
      },
    });

    if (temporary) return result;
    await removeEmptyDirectories(outputDir, outputDir);
    if (!only && config.overwrite === "replace-files") {
      await publishFiles(config, outputDir);
      return result;
    }
    if (only) await mkdir(config.outputDir, { recursive: true });
    const old = await lstat(destination).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
      return undefined;
    });
    if (old) {
      if (config.overwrite === "none" || !old.isDirectory()) {
        throw new Error(t(config.locale, "build.overwriteDenied", { outputDir: destination }));
      }
      await rename(destination, backup);
      keepBackup = true;
    }
    try {
      await rename(only ? modelDir : outputDir, destination);
    } catch (error) {
      if (keepBackup) {
        try {
          await rename(backup, destination);
          keepBackup = false;
        } catch (restoreError) {
          throw new Error(`Could not restore the previous build. It is safe at ${backup}.`, { cause: restoreError });
        }
      }
      throw error;
    }
    keepBackup = false;
    return result;
  } finally {
    if (!keepBackup) {
      await rmWithRetries(temp, { recursive: true, force: true }).catch(error => {
        config.scoped.warn("build.cleanOutputDirFailed", { outputDir: temp, error: String(error) });
      });
    }
  }
}
