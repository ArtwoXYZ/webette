/** A quick rebuild must write the same files as a fresh preview. */
import { expect, test } from "bun:test";
import { readFileSync, renameSync, utimesSync } from "node:fs";
import { join } from "node:path";
import { createPreviewBuilder } from "./index";
import { PreviewCache, PreviewPass, RecentResults } from "./preview-cache";
import { testLogger, testSite } from "../test-site";
import { loadSharp } from "../block-types/image/sharp-loader";

test("the preview bounds retained bytes, refreshes hits and accounts for replacements", () => {
  const cache = new RecentResults<string>(10);
  cache.set("a", "123", 3);
  cache.set("b", "456", 3);
  expect(cache.get("a")).toBe("123");
  cache.set("c", "789", 3);
  expect(cache.get("b")).toBeUndefined();
  cache.set("c", "C", 1);
  cache.set("d", "", 0);
  expect(cache.get("a")).toBe("123");
  cache.set("e", "too large", 9);
  expect(cache.get("e")).toBeUndefined();
  expect(cache.get("c")).toBe("C");
  cache.clear();
  expect(cache.get("c")).toBeUndefined();
});

const drawing = (colour: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="48"><rect width="64" height="48" fill="${colour}"/></svg>`;
const red = drawing("#fa3210");
const blue = drawing("#1032fa");

test("the same pixels can move, but new pixels or a new recipe must be encoded", async () => {
  using site = testSite({ "photo.svg": red });
  const sharp = await loadSharp();
  if (!sharp) throw new Error("Run the image tests with sharp installed");
  const source = join(site.root, "photo.svg");
  const first = join(site.root, "one.png");
  const second = join(site.root, "two.png");
  const cache = new PreviewCache();
  let conversions = 0;
  const encode = (width: number, target = first) => new PreviewPass(cache).writeImage(source, target, String(width), input => {
    conversions++;
    return sharp(input).resize(width).png();
  });

  const date = new Date("2026-01-01T00:00:00Z");
  utimesSync(source, date, date);
  await encode(20);
  const bytes = readFileSync(first);
  await encode(20, second);
  expect(conversions).toBe(1);
  expect(readFileSync(second)).toEqual(bytes);
  site.write("photo.svg", blue);
  utimesSync(source, date, date);
  expect((await encode(20)).width).toBe(20);
  expect(readFileSync(first)).not.toEqual(bytes);
  expect((await encode(32)).width).toBe(32);
  expect(conversions).toBe(3);
  cache.clear();
  await encode(32);
  expect(conversions).toBe(4);
});

test("each preview rechecks its inputs and writes all its outputs from scratch", async () => {
  using site = testSite({ "News/This week/01 Story.md": "First line", "News/This week/02 Badge.svg": red });
  const settings = (size: number) => site.configure({
    site: { title: "Bulletin", icons: { source: "News/This week/02 Badge.svg" } },
    images: { requiresImageEngine: true, reencodeDefault: true, format: "png", sizes: { small: size } },
  });
  settings(16);
  const preview = createPreviewBuilder(site.root, { verbose: false, now: new Date("2026-01-01") }, testLogger);
  const variant = "assets/images/news/this-week/badge@small.png";
  const original = "assets/images/news/this-week/badge@default.png";
  const icon = "assets/icon/favicon.ico";
  const page = "news/this-week/index.html";
  const bytes = (file: string) => readFileSync(join(site.output, file));
  await preview.render();
  const before = [variant, original, icon].map(bytes);
  site.write("_public/" + variant, "Damaged file");
  site.write("News/This week/01 Story.md", "Second line");
  await preview.render();
  expect(site.read(page)).toContain("Second line");
  expect([variant, original, icon].map(bytes)).toEqual(before);

  site.write("News/This week/02 Badge.svg", blue);
  await preview.render();
  for (const [i, file] of [variant, original, icon].entries()) expect(bytes(file)).not.toEqual(before[i]);
  const blueImage = bytes(variant);
  settings(24);
  await preview.render();
  expect(bytes(variant)).not.toEqual(blueImage);
  const files = [variant, original, icon, page, "index.html", "404.html"];
  const warm = files.map(bytes);
  await createPreviewBuilder(site.root, { verbose: false, now: new Date("2026-01-01") }, testLogger).render();
  expect(files.map(bytes)).toEqual(warm);

  site.configure({ site: { title: "New title" } });
  renameSync(join(site.root, "News/This week"), join(site.root, "News/Next week"));
  await preview.render();
  expect(site.exists(page)).toBeFalse();
  expect(site.exists(variant)).toBeFalse();
  expect(site.read("news/next-week/index.html")).toContain("New title");
}, 15000);
