/** Deliver one newly rendered tree to a new folder outside the author's project. */
import { constants } from "node:fs";
import { copyFile, mkdir, readdir, realpath, stat } from "node:fs/promises";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { rmWithRetries } from "../../utils/fs";

export async function checkDestination(rootDir: string, destination: string) {
  const source = await realpath(rootDir);
  const target = join(await realpath(dirname(resolve(destination))), basename(resolve(destination)));
  const rel = relative(source, target);
  if (!isAbsolute(rel) && rel !== ".." && !rel.startsWith(".." + sep)) {
    throw new Error("Choose a destination outside the site folder.");
  }
  return target;
}

const privateFiles = new Set(["_model", "_templates", "_plugins", "nginx.conf", "webette.config.ts", "webette.settings.json"]);

async function copyTree(from: string, to: string) {
  for (const item of await readdir(from, { withFileTypes: true })) {
    const name = item.name.toLowerCase();
    if (name.startsWith(".") || name.endsWith(".log") || privateFiles.has(name)) continue;
    const source = join(from, item.name);
    const target = join(to, item.name);
    if (item.isDirectory()) {
      await mkdir(target);
      await copyTree(source, target);
    } else if (item.isFile()) {
      await copyFile(source, target, constants.COPYFILE_EXCL);
    } else {
      throw new Error("Unexpected link or special file in site output.");
    }
  }
}

export async function copyPublicFiles(from: string, to: string) {
  const index = await stat(join(from, "index.html")).catch(() => undefined);
  if (!index?.isFile()) throw new Error("The site needs a home page before it can be published.");
  // mkdir is exclusive. Never remove a folder that was already there.
  await mkdir(to);
  try {
    await copyTree(from, to);
  } catch (error) {
    await rmWithRetries(to, { recursive: true, force: true });
    throw error;
  }
}
