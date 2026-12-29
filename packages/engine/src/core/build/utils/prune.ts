/** Asset directory protection and incremental output publication. */
import { mkdir, readdir, rename } from "node:fs/promises";
import * as path from "node:path";
import type { BuildConfig } from "../types";
import type { Block, Entry, Site } from "../../model";
import { rmWithRetries } from "../../../utils/fs";
import { checkOutputName } from "../../../utils/path";

export type ExpectedOutputsRegistry = {
  addExpectedOutput: (relativePath: string) => void;
  addExpectedDir: (relativeDir: string) => void;
  expectedOutputs: Set<string>;
  expectedPrefixes: Set<string>;
};

export function createExpectedOutputsRegistry(): ExpectedOutputsRegistry {
  const expectedOutputs = new Set<string>();
  const expectedPrefixes = new Set<string>();

  const addExpectedOutput = (relativePath: string) => {
    if (typeof relativePath !== "string") return;
    const normalized = path.normalize(relativePath).replace(/^[/\\]+/, "").trim();
    if (!normalized) return;
    expectedOutputs.add(normalized);
  };

  const addExpectedDir = (relativeDir: string) => {
    if (typeof relativeDir !== "string") return;
    const normalized = path
      .normalize(relativeDir)
      .replace(/^[/\\]+/, "")
      .replace(/[/\\]+$/, "")
      .trim();
    if (!normalized) return;
    expectedPrefixes.add(normalized + path.sep);
  };

  return { addExpectedOutput, addExpectedDir, expectedOutputs, expectedPrefixes };
}

export function collectProtectedDirs(options: {
  outputDir: string;
  exportDir: string;
  site: Site;
  includeDrafts: boolean;
}): Set<string> {
  const { outputDir, exportDir, site, includeDrafts } = options;
  const exportSegment = path.relative(outputDir, exportDir).replace(/^[/\\]+/, "");
  const assetSegments = [
    (site.config?.images?.outputDir as string | undefined) ?? "assets/images",
    (site.config?.audio?.outputDir as string | undefined) ?? "assets/audio",
    (site.config?.video?.outputDir as string | undefined) ?? "assets/video",
    exportSegment,
  ]
    .map((seg) => seg.replace(/^[/\\]+/, ""))
    .filter(Boolean);

  const dirsToCover = new Set<string>();
  const addDir = (dirPath: string) => dirsToCover.add(path.normalize(dirPath));

  for (const seg of assetSegments) {
    const baseDir = path.join(outputDir, seg);
    addDir(baseDir);
    const normalizedOutput = path.normalize(outputDir);
    let parent = path.dirname(baseDir);
    while (parent && path.normalize(parent) !== normalizedOutput) {
      addDir(parent);
      const nextParent = path.dirname(parent);
      if (nextParent === parent) break;
      parent = nextParent;
    }
  }

  const collectDirForRoute = (route?: string) => {
    if (!route) return;
    const rel = route.replace(/^[/\\]+/, "");
    if (!rel) return;
    checkOutputName(rel);
    const abs = path.join(outputDir, rel);
    let dir = path.dirname(abs);
    if (path.normalize(dir) === path.normalize(outputDir)) return;
    const normalizedOutput = path.normalize(outputDir);
    while (dir && path.normalize(dir).startsWith(normalizedOutput)) {
      addDir(dir);
      const next = path.dirname(dir);
      if (next === dir || path.normalize(next) === normalizedOutput) break;
      dir = next;
    }
  };

  const visitBlocks = (blocks: Block[]) => {
    for (const blk of blocks) {
      collectDirForRoute(blk.route);
      if (blk.content?.variants) {
        for (const variant of blk.content.variants) {
          collectDirForRoute(variant.route);
        }
      }
      if (blk.subBlocks) visitBlocks(blk.subBlocks);
    }
  };

  for (const collection of site.collections ?? []) {
    for (const entry of collection.entries) {
      if (!includeDrafts && entry.isDraft) continue;
      visitBlocks(entry.blocks);
    }
  }
  for (const entry of site.rootEntries ?? []) {
    if (!includeDrafts && entry.isDraft) continue;
    visitBlocks(entry.blocks);
  }

  const visitIndexEntry = (entry: Entry | undefined) => {
    if (!entry) return;
    if (!includeDrafts && entry.isDraft) return;
    visitBlocks(entry.blocks);
  };

  visitIndexEntry(site.indexes?.root);
  for (const entry of Object.values(site.indexes?.collections ?? {})) {
    visitIndexEntry(entry);
  }

  return dirsToCover;
}

/**
 * A preview keeps its output folder and unchanged pages. The finished
 * build tells us which files to keep, including media produced by plugins.
 */
export async function publishFiles(config: BuildConfig, staged: string) {
  const { outputDir, scoped, pluginExpected } = config;
  const { expectedOutputs, expectedPrefixes } = pluginExpected;
  const keep = (file: string) =>
    expectedOutputs.has(file) || [...expectedPrefixes].some(prefix => file.startsWith(prefix));

  async function update(relative: string) {
    const source = path.join(staged, relative);
    const target = path.join(outputDir, relative);
    const files = await readdir(source, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return [];
      throw error;
    });
    const old = new Map((await readdir(target, { withFileTypes: true })).map(item => [item.name, item]));
    for (const file of files) {
      const previous = old.get(file.name);
      old.delete(file.name);
      const name = path.join(relative, file.name);
      const from = path.join(source, file.name);
      const to = path.join(target, file.name);
      if (file.isDirectory() && previous?.isDirectory()) {
        await update(name);
        continue;
      }
      if (previous?.isFile() && file.isFile()) {
        // Avoid loading a large video into memory just to compare it.
        const next = Bun.file(from);
        if (next.size <= 1024 * 1024 && next.size === Bun.file(to).size &&
            Buffer.compare(await next.bytes(), await Bun.file(to).bytes()) === 0) continue;
      } else if (previous) {
        await rmWithRetries(to, { recursive: true, force: true });
      }
      await rename(from, to);
    }
    for (const file of old.values()) {
      const name = path.join(relative, file.name);
      if (keep(name)) continue;
      const to = path.join(target, file.name);
      if (file.isDirectory()) {
        await update(name);
        if ((await readdir(to)).length) continue;
      }
      await rmWithRetries(to, { recursive: file.isDirectory(), force: true });
      scoped.debug("build.outputPruned", { path: to });
    }
  }

  await mkdir(outputDir, { recursive: true });
  await update("");
}
