/**
 * Builds the tutorial site from scratch and compares its `_public/` with the
 * recorded reference (`scripts/tutorial-reference.txt`), or fails loudly.
 *
 *   bun run check:tutorial            # compare with the reference
 *   bun run check:tutorial --accept   # record the current output as the reference
 *
 * The build runs with a fixed clock and in UTC, and starts from an empty
 * `_public/`, so the same sources always give the same output.
 */

process.env.TZ = "UTC";

import assert from "node:assert/strict";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { openTutorial } from "../packages/app/src/shared/tutorial";
import * as path from "node:path";
import { buildClean, checkPages } from "./check-sites";
import { loadSharp } from "../packages/engine/src/core/block-types/image/sharp-loader";
import { diffReference, formatReference, type OutputFile } from "./tutorial-reference";

const root = path.resolve(import.meta.dir, "..");
// Relative on purpose: the site folder is written as given in the exported model.
const siteDir = path.join("packages", "app", "tutorial");
const outputDir = path.join(siteDir, "_public");
const referencePath = path.join("scripts", "tutorial-reference.txt");
const buildClock = new Date("2026-01-01T12:00:00.000Z");

async function readOutput(dir: string): Promise<OutputFile[]> {
  const names = await readdir(dir, { recursive: true, withFileTypes: true });
  const files: OutputFile[] = [];
  for (const item of names) {
    if (!item.isFile()) continue;
    const absolute = path.join(item.parentPath, item.name);
    files.push({
      path: path.relative(dir, absolute).split(path.sep).join("/"),
      content: await Bun.file(absolute).bytes(),
    });
  }
  return files;
}

function printList(title: string, files: string[]) {
  if (!files.length) return;
  console.error(`\n${title}`);
  for (const file of files) console.error(`  ${file}`);
}

process.chdir(root);
const accept = process.argv.includes("--accept");

// Without sharp the site is built without image variants: other pages, other files.
if (!(await loadSharp())) {
  console.error(
    "sharp could not be loaded: the tutorial reference is recorded with image variants.\n" +
      "Run `bun install` and try again."
  );
  process.exit(1);
}

await rm(outputDir, { recursive: true, force: true });
await buildClean(siteDir, { now: buildClock });
const { pages, links, external } = await checkPages(outputDir);
for (const url of external) {
  const host = new URL(url).hostname;
  if (host.endsWith(".local") || host === "docs.webette.org" || host === "store.webette.org") {
    throw new Error(`Placeholder in the tutorial: ${url}`);
  }
}
console.log(`Tutorial: ${pages} pages, ${links} references, ${external.size} external links.`);

// Use a disposable profile here. Opening someone's edited tutorial would
// make this check depend on their last lesson and overwrite their preview.
const profile = await mkdtemp(path.join(tmpdir(), "webette-tutorial-"));
try {
  const french = await openTutorial(path.dirname(siteDir), "fr", profile);
  const output = await buildClean(french, { now: buildClock });
  const result = await checkPages(output);
  assert.equal(result.pages, pages, "The Playgrounds should cover the same pages");
  const manual = "https://tangled.org/artwo.xyz/webette/blob/dev/websites/documentation/";
  const expected = new Set([...external].map(url => url.replace(manual, manual + "fr/")));
  assert.deepEqual(result.external, expected, "Check the lesson links and the image credits in both languages");
  for (const url of expected) {
    if (!url.startsWith(manual)) continue;
    const guide = decodeURIComponent(url.slice(manual.length));
    assert(await Bun.file(path.join(import.meta.dir, "../websites/documentation", guide)).exists(), guide);
  }
  const home = await Bun.file(path.join(output, "index.html")).text();
  assert(home.includes('<html lang="fr">') && home.includes('href="/playground/introduction/"'));
  const lesson = await Bun.file(path.join(output, "playground/reutiliser-un-bloc/index.html")).text();
  assert(lesson.includes("Ajoutez votre prénom") && lesson.includes("<video"));
  assert(!await Bun.file(path.join(output, "playground/un-brouillon/index.html")).exists());
  console.log(`Tutorial (fr): ${result.pages} pages, ${result.links} references, ${result.external.size} external links.`);
} finally {
  await rm(profile, { recursive: true, force: true });
}

const actual = formatReference(await readOutput(outputDir));
const referenceFile = Bun.file(referencePath);

if (accept) {
  await Bun.write(referencePath, actual);
  console.log(`\nReference recorded in ${referencePath}. Commit it with your change.`);
  process.exit(0);
}

if (!(await referenceFile.exists())) {
  console.error(`\nNo reference yet. Record one with: bun run check:tutorial --accept`);
  process.exit(1);
}

const diff = diffReference(await referenceFile.text(), actual);
if (!diff.added.length && !diff.removed.length && !diff.changed.length) {
  console.log("\nThe tutorial output matches the reference.");
  process.exit(0);
}

console.error("\nThe tutorial output differs from the reference.");
printList("Changed:", diff.changed);
printList("Added:", diff.added);
printList("Removed:", diff.removed);
console.error(
  "\nIf this change is intended, record it with: bun run check:tutorial --accept\n" +
    "and commit scripts/tutorial-reference.txt."
);
process.exit(1);
