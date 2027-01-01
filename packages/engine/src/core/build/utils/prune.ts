/** Asset directory protection and incremental output publication. */
import { lstat, readdir } from "node:fs/promises";
import * as path from "node:path";
import type { Block, Entry, Site } from "../../model";
import { checkOutputName, normalizePosixPath } from "../../../utils/path";

/** A plugin can write large files directly. Check that the files it declared made it into this render. */
export function createExpectedOutputsRegistry() {
  const outputs = new Map<string, "file" | "directory">();
  function add(relative: string, type: "file" | "directory") {
    const name = normalizePosixPath(relative).replace(/\/$/, "");
    checkOutputName(name);
    outputs.set(name, type);
  }
  return {
    addExpectedOutput: (name: string) => add(name, "file"),
    addExpectedDir: (name: string) => add(name, "directory"),
    async check(outputDir: string) {
      for (const [name, type] of outputs) {
        const file = await lstat(path.join(outputDir, name)).catch(() => undefined);
        if (type === "file" ? !file?.isFile() : !file?.isDirectory()) {
          throw new Error(`Missing generated ${type}: ${name}`);
        }
      }
    },
  };
}

export type ExpectedOutputsRegistry = ReturnType<typeof createExpectedOutputsRegistry>;

export function collectProtectedDirs(options: {
  outputDir: string;
  site: Site;
  includeDrafts: boolean;
}): Set<string> {
  const { outputDir, site, includeDrafts } = options;
  const assetSegments = [
    (site.config?.images?.outputDir as string | undefined) ?? "assets/images",
    (site.config?.audio?.outputDir as string | undefined) ?? "assets/audio",
    (site.config?.video?.outputDir as string | undefined) ?? "assets/video",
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

/** Keep unchanged files in place. Move the others aside until the model is installed too. */
export async function publishFiles(
  outputDir: string, staged: string, move: (from: string, to?: string) => Promise<void>,
) {
  async function update(source: string, target: string) {
    const old = new Map((await readdir(target, { withFileTypes: true })).map(item => [item.name, item]));
    const files = await readdir(source, { withFileTypes: true });
    const names = new Set(files.map(item => item.name));
    // On a case-insensitive volume a stale name can also refer to the new file.
    for (const name of old.keys()) {
      if (!names.has(name)) await move(path.join(target, name));
    }
    for (const file of files) {
      const previous = old.get(file.name);
      const from = path.join(source, file.name);
      const to = path.join(target, file.name);
      if (file.isDirectory() && previous?.isDirectory()) {
        await update(from, to);
        continue;
      }
      if (previous?.isFile() && file.isFile()) {
        // Avoid loading a large video into memory just to compare it.
        const next = Bun.file(from);
        if (next.size <= 1024 * 1024 && next.size === Bun.file(to).size &&
            Buffer.compare(await next.bytes(), await Bun.file(to).bytes()) === 0) continue;
      }
      if (previous) await move(to);
      await move(from, to);
    }
  }
  await update(staged, outputDir);
}
