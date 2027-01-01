/** Build a clean site folder and fail on warnings, even when packaging examples. */
import assert from "node:assert/strict";
import { copyFile, mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildForArchive } from "../packages/engine/src/core/build";
import { build, Logger } from "../packages/engine/src/index";

export async function buildClean(root: string, options: { now?: Date; archive?: boolean } = {}) {
  const temp = await mkdtemp(join(tmpdir(), "webette-log-"));
  try {
    const log = join(temp, "check.jsonl");
    const logger = new Logger({ locale: "en", scope: "site", logFilePath: log, minLevel: "warn" });
    const output = options.archive ? await buildForArchive(root, logger)
      : (await build(root, { verbose: false, now: options.now }, logger)).outputDir;
    assert(output, "Expected a full site build");
    if (await Bun.file(log).exists()) {
      assert.equal(await Bun.file(log).text(), "", `Build warnings in ${root}`);
    }
    return output;
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

export const publicPath = (file: string) => !file.split("/").some(part =>
  part === "_model" || part.startsWith(".") || part === "nginx.conf");

export async function copySite(from: string, to: string) {
  for (const item of await readdir(from, { withFileTypes: true })) {
    if (!publicPath(item.name) || item.name === "_public" || item.name.endsWith(".log")) continue;
    const dest = join(to, item.name);
    if (item.isDirectory()) {
      await mkdir(dest, { recursive: true });
      await copySite(join(from, item.name), dest);
    } else if (item.isFile()) await copyFile(join(from, item.name), dest);
    else throw new Error(`Unexpected link in ${from}/${item.name}`);
  }
}
