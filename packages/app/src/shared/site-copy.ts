/** The desktop picker and the local preview both choose a parent, never a folder to replace. */
import { basename, isAbsolute, join, resolve } from "node:path";
import { buildPublic, type BuildReport, type Logger } from "webette";

export type CopyResult = { ok: true; path: string; report: BuildReport } | { ok: false };

export async function saveCopy(root: string, parent: string, logger: Logger): Promise<CopyResult> {
  if (!root || !parent || !isAbsolute(parent)) return { ok: false };
  const time = new Date().toISOString().replaceAll(":", "-").replace("T", "_").slice(0, -1);
  const name = basename(resolve(root)).slice(0, 60) || "webette";
  const path = join(parent, name + "-web-" + time);
  try {
    const report = await buildPublic(root, path, logger);
    return { ok: true, path, report };
  } catch {
    return { ok: false };
  }
}
