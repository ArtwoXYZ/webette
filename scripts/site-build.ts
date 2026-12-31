/** Build a clean site folder and fail on warnings, even when packaging examples. */
import assert from "node:assert/strict";
import { copyFile, mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, buildPublic, Logger } from "../packages/engine/src/index";

export async function buildClean(root: string, options: { now?: Date; destination?: string } = {}) {
  const temp = await mkdtemp(join(tmpdir(), "webette-log-"));
  try {
    const log = join(temp, "check.jsonl");
    const logger = new Logger({ locale: "en", scope: "site", logFilePath: log, minLevel: "warn" });
    if (options.destination) await buildPublic(root, options.destination, logger);
    else await build(root, { verbose: false, includeDrafts: false, now: options.now }, logger);
    if (await Bun.file(log).exists()) {
      assert.equal(await Bun.file(log).text(), "", `Build warnings in ${root}`);
    }
    return options.destination ?? join(root, "_public");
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
