/** Read short, optional guide pages from the selected site without loading it. */
import { lstat, readFile, readdir } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { normalizeLocale, type Locale } from "./locale";

export type GuidePage = { title: string; body: string };

export async function siteGuide({ root, locale }: { root: string; locale: Locale }): Promise<GuidePage[]> {
  const guide = join(root, "_guide");
  const directory = async (path: string) => (await lstat(path).catch(() => null))?.isDirectory();
  if (!isAbsolute(root) || !await directory(guide)) return [];
  const lang = normalizeLocale(locale);
  for (const dir of [join(guide, lang), guide, join(guide, lang === "en" ? "fr" : "en")]) {
    if (dir !== guide && !await directory(dir)) continue;
    const files = (await readdir(dir).catch(() => []))
      .filter(name => !name.startsWith(".") && /\.md$/i.test(name))
      .sort((a, b) => a.localeCompare(b, lang, { numeric: true }));
    const pages: GuidePage[] = [];
    let remaining = 64 * 1024;
    for (const name of files.slice(0, 32)) {
      const file = join(dir, name);
      const info = await lstat(file).catch(() => null);
      if (!info?.isFile() || info.size > remaining) continue;
      remaining -= info.size;
      const text = (await readFile(file, "utf8").catch(() => "")).replaceAll("\r\n", "\n").trim();
      const heading = /^# ([^\n]+)\n/.exec(text);
      const body = text.slice(heading?.[0].length ?? 0).trim();
      const title = heading?.[1] || name.replace(/^\d+\s+|\.md$/gi, "");
      if (body && title) pages.push({ title, body });
    }
    if (pages.length) return pages;
  }
  return [];
}
