/** The two editable Playgrounds share artwork only inside the installer. */
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import type { Locale } from "./locale";

// The destination folders are the names a reader follows in each lesson.
const sharedFolders = [
  ["01 Playground/04 Reorder with numbers", "01 Playground/04 Changer l’ordre", "03 Imperial Hotel Interior Lobby.png"],
  ["01 Playground/06 Insert an image inline", "01 Playground/06 Placer une image", "01 1960's Japanese Postcard.jpg"],
  ["01 Playground/07 Ignore a Block", "01 Playground/07 Masquer un bloc", "02 Risshō Kōsei Kai Temple - Reception Room.jpg"],
  ["01 Playground/07 Ignore a Block", "01 Playground/07 Masquer un bloc", "03 Magnetic Field of Uranus.mp4"],
  ["03 Credits/02 Webette Tool License", "03 Crédits/02 Licence du logiciel", "02 Apache-2.0.txt"],
  ["03 Credits/03 Webette Assets License", "03 Crédits/03 Licence des illustrations", "02 CC-BY-4.0.txt"],
  ["03 Credits/04 Drafting Mono Font License", "03 Crédits/04 Licence de Drafting Mono", "02 OFL-1.1.txt"],
  ["03 Credits/05 Webette Trademark Policy", "03 Crédits/05 Utilisation de la marque", "02 TRADEMARK-POLICY.txt"],
] as const;

export function hasTutorial(root: string) {
  return fs.existsSync(path.join(root, "tutorial", "webette.config.ts"));
}

/** Before the lessons were reorganised, the console kept these sites
 * directly in the profile. Offer them only while the folders still exist. */
export function previousTutorials(root: string, userData?: string) {
  const parent = userData ?? path.join(root, ".cache");
  const previous: Partial<Record<Locale, string>> = {};
  for (const locale of ["en", "fr"] as const) {
    const folder = path.join(parent, locale === "fr" ? "tutorial-fr" : "tutorial");
    if (fs.statSync(folder, { throwIfNoEntry: false })?.isDirectory()) previous[locale] = folder;
  }
  return previous;
}

async function assembleFrench(root: string, temp: string) {
  const english = path.join(root, "tutorial");
  for (const file of ["_templates", "_plugins", "index/01 bebette.svg"]) {
    await fs.promises.cp(path.join(english, file), path.join(temp, file), { recursive: true });
  }
  for (const [from, to, file] of sharedFolders) {
    await fs.promises.cp(path.join(english, from, file), path.join(temp, to, file));
  }
  // French content includes just the layouts and plugins with visible text.
  await fs.promises.cp(path.join(root, "tutorial-fr"), temp, { recursive: true });
}

// Replace only a known original. Restoring its backup by hand must stick on the next open.
const originalStyle = "3ff802fcd76226eb404d1819dc1fe5e804a7e2460fe3c89e726e86202423acb2";
const originalChecklist = {
  en: "6a87716878e027efcd99902cf620720aa446c4ba675ddc688e202726a18269f2",
  fr: "e69b2165c7a11d3a29e0496a580f0df67f7164ddc4945df78fc23b819eabc266",
};

function refreshFile(
  parent: string, name: string, relative: string, original: string, source: string, backupName: string,
) {
  const backup = path.join(parent, name + "." + backupName);
  const file = path.join(parent, name, relative);
  try {
    let dir = path.dirname(parent);
    for (const part of ["Playground", name, ...path.dirname(relative).split(path.sep)]) {
      dir = path.join(dir, part);
      if (!fs.lstatSync(dir).isDirectory()) return;
    }
    const stat = fs.lstatSync(file);
    if (!stat.isFile() || stat.nlink !== 1 || stat.size > 32_768 || fs.existsSync(backup)) return;
    const before = fs.readFileSync(file, "utf8");
    if (createHash("sha256").update(before.replaceAll("\r\n", "\n")).digest("hex") !== original) return;

    fs.accessSync(file, fs.constants.W_OK);
    const temp = fs.mkdtempSync(path.join(parent, ".lesson-"));
    try {
      const next = path.join(temp, path.basename(relative));
      fs.copyFileSync(path.join(source, relative), next);
      fs.writeFileSync(backup, before, { flag: "wx" });
      if (fs.readFileSync(file, "utf8") === before) fs.renameSync(next, file);
    } finally {
      fs.rmSync(temp, { recursive: true, force: true });
    }
  } catch {
    // Missing, moved or read-only files must never prevent opening a lesson.
  }
}

/** Keep this set of exercises separate from earlier edits. The path stays
 * the same across builds, even if two windows request the first copy. */
export async function openTutorial(root: string, locale: Locale, userData?: string): Promise<string> {
  const name = locale === "fr" ? "tutorial-fr" : "tutorial";
  if (!userData && locale === "en") return path.join(root, name);
  const parent = path.join(userData ?? path.join(root, ".cache"), "Playground");
  const copy = path.join(parent, name);
  if (fs.statSync(copy, { throwIfNoEntry: false })?.isDirectory()) {
    if (userData) {
      refreshFile(parent, name, path.join("_templates", "assets", "css", "style.css"), originalStyle,
        path.join(root, "tutorial"), "2026.12.30.1.css");
      refreshFile(parent, name, path.join("_templates", "layout", "checklist.hbs"), originalChecklist[locale],
        path.join(root, name), "2026.12.31.4.checklist.hbs");
    }
    return copy;
  }
  await fs.promises.mkdir(parent, { recursive: true });
  const temp = await fs.promises.mkdtemp(path.join(parent, ".tutorial-"));
  try {
    if (locale === "fr") await assembleFrench(root, temp);
    else await fs.promises.cp(path.join(root, name), temp, { recursive: true });
    try {
      await fs.promises.rename(temp, copy);
    } catch (error) {
      if (!fs.statSync(copy, { throwIfNoEntry: false })?.isDirectory()) throw error;
    }
  } finally {
    await fs.promises.rm(temp, { recursive: true, force: true });
  }
  return copy;
}
