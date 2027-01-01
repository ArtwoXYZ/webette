/** Only files from a complete build may be reviewed for publication. */
import { createHash } from "node:crypto";
import { constants, createReadStream } from "node:fs";
import { chmod, copyFile, lstat, mkdir, readdir, readFile, realpath, rm } from "node:fs/promises";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { getEnv } from "../../config/env";
import { checkLocalPath } from "../../utils/fs";
import { checkOutputName } from "../../utils/path";

export async function checkDestination(rootDir: string, destination: string) {
  const source = await realpath(rootDir);
  const target = join(await realpath(dirname(resolve(destination))), basename(resolve(destination)));
  const rel = relative(source, target);
  if (!isAbsolute(rel) && rel !== ".." && !rel.startsWith(".." + sep)) {
    throw new Error("Choose a destination outside the site folder.");
  }
  return target;
}

const privateNames = new Set([
  "_model", "_templates", "_plugins", "_guide", "_starter", "_public",
  "webette.config.ts", "webette.settings.json", "webette.tool.ts",
  "logs.jsonl", "settings.previous.json", "nginx.conf", "thumbs.db", "desktop.ini",
]);

export function privateName(name: string) {
  const lower = name.toLowerCase();
  return lower.startsWith(".") || lower.endsWith(".log") || lower.endsWith(".webt") || privateNames.has(lower);
}

/** Theme assets and plugin files follow the same rules as generated pages. */
export async function cleanOutput(root: string, htaccess: boolean) {
  async function visit(dir: string) {
    for (const item of await readdir(dir, { withFileTypes: true })) {
      const file = join(dir, item.name);
      if (!item.isDirectory() && !item.isFile()) throw new Error(`Unexpected link or special file: ${file}`);
      if (htaccess && dir === root && item.isFile() && item.name === ".htaccess") continue;
      if (privateName(item.name)) await rm(file, { recursive: true });
      else {
        checkOutputName(item.name);
        if (item.isDirectory()) await visit(file);
      }
    }
  }
  await visit(root);
}

/** Hash the actual bytes of the review, including large media, without loading a whole site into memory. */
export function inventory(root: string) {
  return listFiles(root);
}

async function listFiles(root: string, snapshot?: string) {
  const entries: [string, string][] = [];
  // OpenSSH copies local modes. Only the snapshot inside the private review needs public access.
  const setModes = snapshot && process.platform !== "win32";
  async function visit(dir: string, prefix: string) {
    if (!(await lstat(dir)).isDirectory()) throw new Error(`Expected a folder: ${dir}`);
    if (snapshot) {
      await mkdir(join(snapshot, prefix));
      if (setModes) await chmod(join(snapshot, prefix), 0o755);
    }
    for (const item of await readdir(dir, { withFileTypes: true })) {
      const file = join(dir, item.name);
      const name = prefix + item.name;
      // Opening the build in Finder or Explorer can create local metadata. Never copy it.
      if (snapshot && item.isFile() && /^(?:\.DS_Store|Thumbs\.db|desktop\.ini)$/i.test(item.name)) continue;
      if (name !== ".htaccess" || !item.isFile()) {
        checkOutputName(item.name);
        if (privateName(item.name)) throw new Error(`Private file in the build: ${name}`);
      }
      if (item.isDirectory()) await visit(file, name + "/");
      else if (item.isFile()) {
        const target = snapshot ? join(snapshot, name) : file;
        if (snapshot) {
          await copyFile(file, target, constants.COPYFILE_EXCL);
          if (setModes) await chmod(target, 0o644);
        }
        const hash = createHash("sha256");
        for await (const chunk of createReadStream(target)) hash.update(chunk);
        entries.push([name, hash.digest("hex")]);
      } else throw new Error(`Unexpected link or special file: ${file}`);
    }
  }
  await visit(root, "");
  return Object.fromEntries(entries);
}

/** No site code runs here. An old preview, an extra file or a changed page needs another Build. */
export async function reviewBuild(rootDir: string, snapshot: string) {
  const { env } = await getEnv();
  const output = env.build.outputDirName;
  checkOutputName(output);
  const record = join(env.logging.dirName, "build", "files.json");
  if (!(await checkLocalPath(rootDir, record))?.isFile() ||
      !(await checkLocalPath(rootDir, output))?.isDirectory()) throw new Error("Build the site first.");
  const saved = JSON.parse(await readFile(join(rootDir, record), "utf8"));
  if (saved?.output !== output || !saved.files || !Object.hasOwn(saved.files, "index.html")) {
    throw new Error("Build the site with a home page first.");
  }
  const files = await listFiles(join(rootDir, output), await checkDestination(rootDir, snapshot));
  if (Object.keys(files).length !== Object.keys(saved.files).length ||
      Object.entries(files).some(([name, hash]) => saved.files[name] !== hash)) {
    throw new Error("The generated files have changed. Build the site again.");
  }
  return { files, output };
}
