/**
 * Builds the desktop app for the system this runs on, ready to hand out.
 *
 *   bun run package:app
 *
 * Electrobun only builds for its host, so the release workflow
 * (`.github/workflows/release.yml`) runs this once per system. The result
 * is a single file in `packages/app/artifacts/`, named after webette and
 * its version.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { ARTIFACT_FOLDER, distributableFor } from "./app-artifacts";

const root = path.resolve(import.meta.dir, "..");
const appDir = path.join(root, "packages", "app");
const artifactDir = path.join(root, ARTIFACT_FOLDER);

function megabytes(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

try {
  const { version } = (await Bun.file(path.join(appDir, "package.json")).json()) as {
    version: string;
  };
  const { built, published } = distributableFor(version, process.platform, process.arch);

  // Ship just the tutorial sources tracked by Git. Never include a local
  // preview, project logs or files someone added while trying the example.
  for (const name of ["tutorial", "tutorial-fr"]) {
    const tutorialDir = path.join(appDir, name);
    const tracked = Bun.spawnSync(["git", "ls-files", "-z"], { cwd: tutorialDir });
    if (tracked.exitCode !== 0) throw new Error("Could not list the tutorial's files with Git.");
    const files = tracked.stdout.toString().split("\0").filter(Boolean);
    if (!files.includes("webette.config.ts")) throw new Error(`Missing sources for ${name}`);
    const source = path.join(appDir, "build", name);
    fs.rmSync(source, { recursive: true, force: true });
    for (const file of files) {
      const target = path.join(source, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(path.join(tutorialDir, file), target);
    }
  }

  const build = Bun.spawnSync([process.execPath, "x", "--bun", "electrobun", "build", "--env=stable"], {
    cwd: appDir,
    env: { ...process.env, WEBETTE_PACKAGE_TUTORIAL: "1" },
    stdio: ["ignore", "inherit", "inherit"],
  });
  if (build.exitCode !== 0) {
    throw new Error("The desktop app did not build: see the messages above.");
  }

  const builtPath = path.join(artifactDir, built);
  if (!fs.existsSync(builtPath)) {
    throw new Error(`The build finished without producing ${built}.`);
  }

  // Electrobun also writes what its updater would download (a second
  // archive and `update.json`). In-app update is not wired yet: only the
  // installer is kept, so the folder holds exactly what gets published.
  const publishedPath = path.join(artifactDir, published);
  fs.renameSync(builtPath, publishedPath);
  for (const name of fs.readdirSync(artifactDir)) {
    if (name !== published) fs.rmSync(path.join(artifactDir, name), { recursive: true });
  }

  const { size } = fs.statSync(publishedPath);
  console.log(`\nDesktop app ready: ${path.relative(root, publishedPath)} (${megabytes(size)})`);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
