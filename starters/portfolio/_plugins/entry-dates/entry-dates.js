/** Give an entry its original publication and revision dates. */
import { lstat, readFile } from "node:fs/promises";
import { join } from "node:path";

async function dateIn(root, folder, marker) {
  const relative = join(folder, marker);
  const file = join(root, relative);
  const info = await lstat(file).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (!info) return;
  if (!info.isFile() || info.size > 256) throw new Error(`Check the date file ${relative}.`);

  const text = (await readFile(file, "utf8")).trim();
  const pattern = /^(\d{4}-\d{2}-\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2}))?$/;
  const day = pattern.exec(text)?.[1];
  const date = new Date(text);
  // Some engines silently turn 31 February into a day in March.
  if (!day || !Number.isFinite(date.getTime()) || new Date(day).toISOString().slice(0, 10) !== day) {
    throw new Error(`Write a date like 2026-03-16 or 2026-03-16T18:30:00+01:00 in ${relative}.`);
  }
  return date.toISOString();
}

export default {
  pluginId: "entry-dates",

  async transformEntry(entry, ctx) {
    if (entry.isIndex || !ctx.readContent) return;
    const created = await dateIn(ctx.rootDir, entry.path, "created.webt");
    const updated = await dateIn(ctx.rootDir, entry.path, "updated.webt");
    if (created && updated && created > updated) {
      throw new Error(`The update predates publication in ${entry.path}. Check created.webt and updated.webt.`);
    }
    if (created) {
      entry.createdAt = created;
      // A calendar date on an artwork stays the same wherever the site is built.
      entry.dateLabel = new Intl.DateTimeFormat(ctx.siteConfig?.lang || "fr", {
        dateStyle: "long", timeZone: "UTC",
      }).format(new Date(created));
    }
    if (updated) entry.updatedAt = updated;
  },
};
