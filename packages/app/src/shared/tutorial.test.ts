/** Switching console languages must never reset a lesson in progress. */
import { expect, test } from "bun:test";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { hasTutorial, openTutorial, previousTutorials } from "./tutorial";

const app = resolve(import.meta.dir, "../..");

test("French and English tutorials keep independent edits across upgrades and simultaneous opens", async () => {
  const profile = mkdtempSync(join(tmpdir(), "webette-profile-"));
  try {
    expect(hasTutorial(app)).toBe(true);
    expect(previousTutorials(app, profile)).toEqual({});
    const french = "01 Playground/01 Changer un mot/01 Bonjour.md";
    const english = "01 Playground/01 Change a word/01 Hello.md";
    const en = await openTutorial(app, "en", profile);
    expect(await Bun.file(join(en, english)).text()).toContain("my name is Bebette");
    await Bun.write(join(en, english), "My first sentence.");
    await Bun.write(join(en, "_plugins/map/map.js"), "My own plugin");

    const [first, second] = await Promise.all([openTutorial(app, "fr", profile), openTutorial(app, "fr", profile)]);
    expect(first).toBe(second);
    expect(await Bun.file(join(first, french)).text()).toContain("je m’appelle Bebette");
    expect(await Bun.file(join(first, "_plugins/map/map.js")).text()).toContain("Plan du tutoriel");
    expect(Bun.file(join(first, "01 Playground/07 Masquer un bloc/03 Magnetic Field of Uranus.mp4")).size).toBeGreaterThan(0);

    await Bun.write(join(first, french), "Ma première phrase.");
    expect(await Bun.file(join(await openTutorial(app, "fr", profile), french)).text()).toBe("Ma première phrase.");
    expect(await Bun.file(join(await openTutorial(app, "en", profile), english)).text()).toBe("My first sentence.");
    expect(previousTutorials(app, profile)).toEqual({});
    expect(readdirSync(join(profile, "Playground")).sort()).toEqual(["tutorial", "tutorial-fr"]);
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
}, 15000);

test("an upgrade leaves earlier lessons and plugins in place, accessible in their own language", async () => {
  const profile = mkdtempSync(join(tmpdir(), "webette-profile-"));
  try {
    const en = join(profile, "tutorial");
    const fr = join(profile, "tutorial-fr");
    const lesson = "01 Playground/01 Introduction/00 intro.md";
    await Bun.write(join(fr, lesson), "Bonjour, moi c’est Camille.");
    expect(previousTutorials(app, profile)).toEqual({ fr });
    await Bun.write(join(en, lesson), "Hello, I’m Alex.");
    await Bun.write(join(fr, "_plugins/map/map.js"), "Custom map");

    const copy = await openTutorial(app, "fr", profile);
    expect(copy).not.toBe(fr);
    expect(await openTutorial(app, "en", profile)).not.toBe(en);
    expect(await Bun.file(join(copy, "_plugins/map/map.js")).text()).toContain("Plan du tutoriel");
    expect(previousTutorials(app, profile)).toEqual({ fr, en });
    expect(await Bun.file(join(en, lesson)).text()).toBe("Hello, I’m Alex.");
    expect(await Bun.file(join(fr, lesson)).text()).toBe("Bonjour, moi c’est Camille.");
    expect(await Bun.file(join(fr, "_plugins/map/map.js")).text()).toBe("Custom map");
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
}, 15000);

test("reopening a Playground respects a changed or removed stylesheet", async () => {
  const profile = mkdtempSync(join(tmpdir(), "webette-styles-"));
  try {
    const file = "_templates/assets/css/style.css";
    const local = join(profile, "Playground", "tutorial-fr", file);
    const css = await Bun.file(join(app, "tutorial", file)).text() + "\n/* Camille */\n";
    await Bun.write(local, css);
    await openTutorial(app, "fr", profile);
    expect(await Bun.file(local).text()).toBe(css);
    rmSync(local);
    await openTutorial(app, "fr", profile);
    expect(await Bun.file(local).exists()).toBe(false);
    expect(readdirSync(join(profile, "Playground"))).toEqual(["tutorial-fr"]);
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
});

test("an interrupted first copy leaves no partial site and can be retried", async () => {
  const root = mkdtempSync(join(tmpdir(), "webette-tutorial-"));
  try {
    const profile = join(root, "profile");
    expect(hasTutorial(root)).toBe(false);
    await expect(openTutorial(root, "fr", profile)).rejects.toThrow();
    expect(readdirSync(join(profile, "Playground"))).toEqual([]);
    await Bun.write(join(root, "tutorial/webette.config.ts"), "export default {}");
    expect(hasTutorial(root)).toBe(true);
    const copy = await openTutorial(root, "en", profile);
    expect(await Bun.file(join(copy, "webette.config.ts")).text()).toBe("export default {}");
    expect(await openTutorial(root, "en")).toBe(join(root, "tutorial"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the publication checklist describes the shipped menu and preserves local edits", async () => {
  const profile = mkdtempSync(join(tmpdir(), "webette-lesson-"));
  try {
    for (const locale of ["fr", "en"] as const) {
      const file = join(await openTutorial(app, locale, profile), "_templates/layout/checklist.hbs");
      const content = await Bun.file(file).text();
      expect(content).toContain(locale === "fr" ? "Publier → Publier par SFTP…" : "Publish → Publish via SFTP…");
      expect(content).toContain(locale === "fr" ? "Voir les changements" : "Check changes");
      await Bun.write(file, "My own checklist");
      await openTutorial(app, locale, profile);
      expect(await Bun.file(file).text()).toBe("My own checklist");
    }
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
});
