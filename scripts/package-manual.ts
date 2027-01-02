/** Build the sample cartridges from the files readers copy or download. */
import assert from "node:assert/strict";
import { mkdir, readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { packFiles, type StarterManifest } from "../packages/app/src/shared/cartridge";
import { checkCartridgeConfig } from "../packages/app/src/shared/cartridge-config";

const repo = join(import.meta.dir, "..");
export const manual = join(repo, "websites/documentation");
export const downloads = join(manual, "_templates/assets/downloads");
const bytes = (text: string) => new TextEncoder().encode(text);

/** A lesson may split its examples over several numbered Markdown blocks. */
export async function lessonSource(folder: string) {
  const names = (await readdir(folder)).filter(name => name.endsWith(".md")).sort();
  const blocks = await Promise.all(names.map(name => readFile(join(folder, name), "utf8")));
  return blocks.join("\n\n").replaceAll("\r\n", "\n");
}

export async function lessonFiles(locale: "en" | "fr", lesson: string) {
  const page = join(manual, locale === "fr" ? "fr" : "", "05 Developers", lesson);
  const source = await lessonSource(page);
  const files: Record<string, Uint8Array> = {};
  // A bold file path immediately before a fence means “the entire file”.
  for (const [, path, body] of source.matchAll(/^\*\*`([^`\n]+)`\*\*\n\n```\w+\n([\s\S]*?)^```$/gm)) {
    assert(path && body && !files[path] && !path.includes("..") && !path.startsWith("/"), page);
    files[path] = bytes(body);
  }
  assert(Object.keys(files).length, page);
  return files;
}

export async function lessonDownloads(locale: "en" | "fr") {
  const site = await lessonFiles(locale, "01 First site");
  const theme = await lessonFiles(locale, "02 Templates");
  const plugin = await lessonFiles(locale, "03 Plugin");
  const packaging = await lessonFiles(locale, "04 Cartridge");
  const manifest = "_starter/manifest.json";
  const label: StarterManifest = JSON.parse(new TextDecoder().decode(packaging[manifest]));
  assert.equal(label.id, locale === "fr" ? "mon-site" : "my-site");
  const { plugins, ...rest } = label;
  const simple: StarterManifest = {
    ...rest, format: 1, name: label.title,
    description: locale === "fr" ? "Le site du manuel, avec une collection et une entrée." : "The sample site with one collection and one entry.",
  };
  const notice = await readFile(join(repo, "NOTICE"), "utf8");
  const licenses = {
    "LICENSE.txt": await readFile(join(repo, "LICENSE")),
    "NOTICE.txt": bytes(notice.trimEnd() + "\nhttps://tangled.org/artwo.xyz/webette/blob/main/LICENSING.md\n"),
  };
  const shared = { ...site, ...theme, ...packaging, ...licenses };
  const basic = {
    ...shared,
    [manifest]: bytes(JSON.stringify(simple, null, 2) + "\n"),
    "_starter/label.png": await readFile(join(downloads, "label-" + locale + ".png")),
  };
  const withPlugin = {
    ...shared, ...plugin,
    "_starter/label.png": await readFile(join(downloads, "label-plugin-" + locale + ".png")),
  };
  checkCartridgeConfig(basic, simple);
  checkCartridgeConfig(withPlugin, label);
  return {
    ...licenses,
    [label.id + ".zip"]: packFiles(basic),
    [label.id + "-plugin.zip"]: packFiles(withPlugin),
  };
}

if (import.meta.main) {
  await mkdir(downloads, { recursive: true });
  const files = { ...await lessonDownloads("en"), ...await lessonDownloads("fr") };
  for (const [file, contents] of Object.entries(files)) {
    await Bun.write(join(downloads, file), contents);
    console.log("Packaged " + file);
  }
}
