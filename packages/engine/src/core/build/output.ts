/** Install the visitor files and their private model together, after a successful render. */
import { lstat, mkdir, mkdtemp, readdir, realpath, rename, writeFile } from "node:fs/promises";
import * as path from "node:path";
import { t } from "../../logging/i18n";
import { checkLocalPath, removeEmptyDirectories, rmWithRetries } from "../../utils/fs";
import { checkOutputName } from "../../utils/path";
import { cleanOutput, inventory } from "./public";
import { publishFiles } from "./utils/prune";
import { writeNginxSampleFile } from "./utils/server-files";
import type { BuildConfig } from "./types";

function contains(parent: string, child: string) {
  const relative = path.relative(parent.toLowerCase(), child.toLowerCase());
  return relative !== ".." && !relative.startsWith(".." + path.sep) && !path.isAbsolute(relative);
}

async function validateOutput(config: BuildConfig) {
  const { rootDir, outputDir, site, toolEnv, scoped, locale, journalDir } = config;
  const templates = path.resolve(rootDir, config.siteTemplatesRoot ?? toolEnv.templates.root);
  const name = toolEnv.build.outputDirName;
  checkOutputName(name);
  const plugins = site.config?.plugins;
  const sources = [journalDir, templates, ...["_templates", "_plugins", "_starter", "_guide",
    ...(Array.isArray(plugins) ? plugins : plugins ? [plugins.dir] : []),
  ].map(dir => path.resolve(rootDir, dir))];
  if (sources.some(dir => contains(outputDir, dir) || contains(dir, outputDir))) {
    throw new Error(`Keep the output separate from templates, plugins and local data: ${outputDir}`);
  }
  if (config.templatesAssets) {
    checkOutputName(config.assetsBaseRelative ?? "");
    const assets = path.resolve(templates, config.templatesAssets.dir);
    if (await existing(assets)) {
      const base = await realpath(templates);
      const source = await realpath(assets);
      if (base === source || !contains(base, source) || contains(source, await realpath(rootDir))) {
        throw new Error(`Choose an assets folder inside the templates: ${assets}`);
      }
    }
  }
  for (const media of [site.config?.images, site.config?.video, site.config?.audio]) {
    if (media?.outputDir !== undefined) checkOutputName(media.outputDir);
  }
  await checkLocalPath(rootDir, toolEnv.logging.dirName);
  const destination = await checkLocalPath(rootDir, name);
  if (!destination || config.preview || config.exportModel.only) return;
  if (!destination.isDirectory()) {
    scoped.error("build.outputNotDirectory", { outputDir });
    throw new Error(t(locale, "build.outputNotDirectory", { outputDir }));
  }
  if (config.overwrite === "none") {
    scoped.error("build.overwriteDenied", { outputDir });
    throw new Error(t(locale, "build.overwriteDenied", { outputDir }));
  }
  if (config.overwrite === "replace-files") await checkExistingFiles(outputDir);
}

async function checkExistingFiles(dir: string): Promise<void> {
  for (const file of await readdir(dir, { withFileTypes: true })) {
    const target = path.join(dir, file.name);
    if (file.isSymbolicLink()) throw new Error(`Remove the symbolic link in the output: ${target}`);
    if (file.isDirectory()) await checkExistingFiles(target);
  }
}

async function existing(file: string) {
  return lstat(file).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error;
  });
}

/** Use the last finished model to seed a preview. Subsequent saves have their own history. */
async function previousModel(config: BuildConfig, previewDir?: string) {
  const { rootDir, toolEnv, outputDir, journalDir } = config;
  if (previewDir) {
    const model = path.join(previewDir, "model");
    if (await existing(model)) return model;
  }
  const model = path.join(journalDir, "build", "model");
  const file = path.join(toolEnv.logging.dirName, "build", "model", "site.json");
  if (await checkLocalPath(rootDir, file)) {
    await checkExistingFiles(model);
    return model;
  }
  const legacy = path.join(outputDir, "_model");
  if ((await checkLocalPath(rootDir, path.join(toolEnv.build.outputDirName, "_model")))?.isDirectory()) {
    await checkExistingFiles(legacy);
    return legacy;
  }
  if (config.exportModel.only && await checkLocalPath(rootDir, path.join(toolEnv.logging.dirName, "export", "site.json"))) {
    await checkExistingFiles(config.exportModel.dir);
    return config.exportModel.dir;
  }
  return model;
}

export async function withBuildOutput<T>(
  config: BuildConfig,
  render: (working: BuildConfig, history: string) => Promise<T>,
  previewDir?: string,
): Promise<T> {
  await validateOutput(config);
  const { exportModel: { only }, journalDir, toolEnv, scoped } = config;
  const history = await previousModel(config, previewDir);
  const parent = previewDir ?? (only ? journalDir : path.dirname(config.outputDir));
  await mkdir(parent, { recursive: true });
  const temp = await mkdtemp(path.join(parent, ".webette-build-"));
  const outputDir = path.join(temp, "site");
  const data = path.join(temp, "data");
  const modelDir = path.join(data, "model");

  // If a move fails (a locked file, for instance), undo only our own moves.
  const moves: [string, string][] = [];
  async function move(from: string, to = path.join(temp, "old-" + moves.length)) {
    await rename(from, to);
    moves.push([from, to]);
  }
  async function replace(from: string, to: string, overwrite = true) {
    const old = await existing(to);
    if (old) {
      if (!old.isDirectory() || !overwrite) {
        throw new Error(t(config.locale, "build.overwriteDenied", { outputDir: to }));
      }
      if (!previewDir && contains(journalDir, to) && (await readdir(to)).length) {
        const marker = only ? "site.json" : "files.json";
        if (!(await existing(path.join(to, marker)))?.isFile()) {
          throw new Error(`Move this folder before building. It contains other files: ${to}`);
        }
      }
      await move(to);
    }
    await move(from, to);
  }

  let keepBackup = false;
  try {
    await mkdir(outputDir);
    const result = await render({
      ...config,
      outputDir,
      exportModel: { dir: modelDir, only },
      toolEnv: {
        ...toolEnv,
        build: {
          ...toolEnv.build,
          outputDirName: path.relative(config.rootDir, outputDir),
          includeDrafts: config.includeDrafts, readContent: config.readContent, exportModel: { only },
          writeHtaccess: config.writeHtaccess, writeNginxSample: config.shouldWriteNginxSample,
          prettyPrint: config.prettyPrint, protectAssets: config.protectAssets, generateIndex: config.generateIndex,
        },
      },
    }, history);

    if (only) {
      await replace(modelDir, config.exportModel.dir, config.overwrite !== "none");
      return result;
    }
    await cleanOutput(outputDir, config.writeHtaccess);
    await config.pluginExpected.check(outputDir);
    await removeEmptyDirectories(outputDir, outputDir);
    if (previewDir) {
      await replace(outputDir, path.join(previewDir, "site"));
      await replace(modelDir, path.join(previewDir, "model"));
      return result;
    }

    const files = await inventory(outputDir);
    await writeFile(path.join(data, "files.json"), JSON.stringify({ output: toolEnv.build.outputDirName, files }, null, 2));
    await writeNginxSampleFile({
      outputDir: data, writeNginxSample: config.shouldWriteNginxSample, writeIfChanged: config.writeIfChanged,
    });
    await mkdir(journalDir, { recursive: true });
    const legacy = path.join(config.outputDir, "_model");
    const saved = path.join(journalDir, "previous-model");
    const migrate = (await existing(legacy))?.isDirectory();
    if (migrate) {
      // The old folder may include a draft last seen in Test. Keep the original intact.
      if (await existing(saved)) throw new Error(`Move this backup before saving another model: ${saved}`);
      await move(legacy, saved);
    }
    if (config.overwrite === "replace-files" && await existing(config.outputDir)) {
      await publishFiles(config.outputDir, outputDir, move);
    } else {
      await replace(outputDir, config.outputDir, config.overwrite !== "none");
    }
    await replace(data, path.join(journalDir, "build"));
    if (migrate) scoped.info("build.previousModel", { path: saved });
    return result;
  } catch (error) {
    let failure: Error | undefined;
    for (const [from, to] of moves.reverse()) {
      try {
        await rename(to, from);
      } catch (restoreError) {
        keepBackup = true;
        failure ??= new Error(`Could not restore ${from}. The previous files are at ${to}.`, { cause: restoreError });
      }
    }
    throw failure ?? error;
  } finally {
    if (!keepBackup) {
      await rmWithRetries(temp, { recursive: true, force: true }).catch(error => {
        scoped.warn("build.cleanOutputDirFailed", { outputDir: temp, error: String(error) });
      });
    }
  }
}
