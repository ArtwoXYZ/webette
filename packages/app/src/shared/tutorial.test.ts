/** Switching console languages must never reset a lesson in progress. */
import { expect, test } from "bun:test";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { hasTutorial, openTutorial } from "./tutorial";

const app = resolve(import.meta.dir, "../..");

test("French and English tutorials keep independent edits across upgrades and simultaneous opens", async () => {
  const profile = mkdtempSync(join(tmpdir(), "webette-profile-"));
  try {
    expect(hasTutorial(app)).toBe(true);
    const lesson = "01 Playground/01 Introduction/00 intro.md";
    const source = join(profile, "tutorial");
    await Bun.write(join(source, lesson), "My first sentence.");
    await Bun.write(join(source, "_plugins/map/map.js"), "My own plugin");
    expect(await openTutorial(app, "en", profile)).toBe(source);
    expect(existsSync(join(profile, "tutorial-fr"))).toBe(false);

    const [first, second] = await Promise.all([openTutorial(app, "fr", profile), openTutorial(app, "fr", profile)]);
    expect(first).toBe(second);
    expect(await Bun.file(join(first, lesson)).text()).toContain("votre prénom");
    expect(await Bun.file(join(first, "_plugins/map/map.js")).text()).toContain("Plan du tutoriel");
    expect(Bun.file(join(first, "01 Playground/07 Masquer un bloc/03 Magnetic Field of Uranus.mp4")).size).toBeGreaterThan(0);

    await Bun.write(join(first, lesson), "Ma première phrase.");
    expect(await Bun.file(join(await openTutorial(app, "fr", profile), lesson)).text()).toBe("Ma première phrase.");
    expect(await Bun.file(join(await openTutorial(app, "en", profile), lesson)).text()).toBe("My first sentence.");
    expect(readdirSync(profile).sort()).toEqual(["tutorial", "tutorial-fr"]);
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
}, 15000);

test("an interrupted first copy leaves no partial site and can be retried", async () => {
  const root = mkdtempSync(join(tmpdir(), "webette-tutorial-"));
  try {
    const profile = join(root, "profile");
    expect(hasTutorial(root)).toBe(false);
    await expect(openTutorial(root, "fr", profile)).rejects.toThrow();
    expect(readdirSync(profile)).toEqual([]);
    await Bun.write(join(root, "tutorial/webette.config.ts"), "export default {}");
    expect(hasTutorial(root)).toBe(true);
    const copy = await openTutorial(root, "en", profile);
    expect(await Bun.file(join(copy, "webette.config.ts")).text()).toBe("export default {}");
    expect(await openTutorial(root, "en")).toBe(join(root, "tutorial"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
