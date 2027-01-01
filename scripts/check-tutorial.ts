/**
 * Builds the tutorial site from scratch and compares its `_public/` with the
 * recorded reference (`scripts/tutorial-reference.txt`), or fails loudly.
 *
 *   bun run check:tutorial            # compare with the reference
 *   bun run check:tutorial --accept   # record the current output as the reference
 *
 * The build runs with a fixed clock and in UTC, and starts from an empty
 * output and history, so the same sources always give the same output.
 */

process.env.TZ = "UTC";

import assert from "node:assert/strict";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { openTutorial } from "../packages/app/src/shared/tutorial";
import * as path from "node:path";
import { checkPages } from "./check-sites";
import { buildClean } from "./site-build";
import { checkLocalPath } from "../packages/engine/src/utils/fs";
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

// Follow the actions a new reader sees, independently of the site menu.
async function checkFirstLesson(output: string, locale: "fr" | "en") {
  const fr = locale === "fr";
  const page = (route: string) => Bun.file(path.join(output, route, "index.html")).text();
  const links = (html: string, selector: string) => {
    const targets: (string | null)[] = [];
    new HTMLRewriter().on(selector, {
      element(link) { targets.push(link.getAttribute("href")); },
    }).transform(html);
    return targets;
  };
  const home = await page("/");
  assert(!await Bun.file(path.join(output, "_model/site.json")).exists());
  assert(!home.includes("data-webette-preview"));
  assert(home.includes(`<html lang="${locale}">`));
  const start = fr ? "/playground/changer-un-mot/" : "/playground/change-a-word/";
  assert.deepEqual(links(home, "main a.button"), [start]);
  const first = await page(start);
  assert.deepEqual(links(first, "article a"), [fr ? "/playground/mettre-en-gras/" : "/playground/make-text-bold/"]);
  const greeting = fr ? "Bonjour, je m’appelle Bebette" : "Hello, my name is Bebette";
  assert(first.includes(greeting) && first.includes(fr ? "01 Bonjour.md" : "01 Hello.md"));
  const reuse = await page(fr ? "/playground/reutiliser-un-bloc/" : "/playground/reuse-a-block/");
  assert(reuse.includes(greeting) && reuse.includes("<video"));
  assert.deepEqual(links(await page("/playground/"), "aside.topics a"), ["/playground/tag/"]);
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

if ((await checkLocalPath(siteDir, ".webette/build/files.json"))?.isFile()) {
  await rm(path.join(siteDir, ".webette", "build"), { recursive: true });
}
await rm(outputDir, { recursive: true, force: true });
await buildClean(siteDir, { now: buildClock });
const { pages, links, external } = await checkPages(outputDir);
await checkFirstLesson(outputDir, "en");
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
  const expected = new Set([...external].map(url =>
    url.replace(/^https:\/\/(doc|hub)\.webette\.org\//, "$&fr/")));
  assert.deepEqual(result.external, expected, "Check the lesson links and the image credits in both languages");
  for (const host of ["doc.webette.org", "hub.webette.org"]) {
    assert([...external].some(url => new URL(url).host === host), "Missing tutorial link to " + host);
  }
  await checkFirstLesson(output, "fr");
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
