/** Keep publishing receipts inside the site's journal, outside the web root. */
import * as path from "node:path";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { checkLocalPath } from "../utils/fs";
import type { PluginContext } from "./types";

export function pluginState(ctx: PluginContext, id: string) {
  function name() {
    if (!/^[a-z0-9][a-z0-9._-]{0,95}$/i.test(id)) throw new Error(`Invalid plugin name: ${id}`);
    return path.join(ctx.env.logging.dirName, "plugins", id + ".json");
  }

  return {
    async readState(): Promise<unknown> {
      const file = name();
      const info = await checkLocalPath(ctx.rootDir, file);
      if (!info) return;
      if (!info.isFile()) throw new Error(`Invalid plugin data: ${file}`);
      return JSON.parse(await readFile(path.join(ctx.rootDir, file), "utf8"));
    },
    async saveState(value: unknown) {
      const file = name();
      await checkLocalPath(ctx.rootDir, file);
      const target = path.join(ctx.rootDir, file);
      const dir = path.dirname(target);
      await mkdir(dir, { recursive: true });
      const temp = path.join(dir, crypto.randomUUID() + ".tmp");
      try {
        await writeFile(temp, JSON.stringify(value, null, 2) + "\n", { flag: "wx", mode: 0o600 });
        await rename(temp, target);
      } finally {
        await rm(temp, { force: true });
      }
    },
  };
}
