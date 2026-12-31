/** A guide lives in a normal folder. Read the selected language without following links. */
import { expect, test } from "bun:test";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { siteGuide } from "./site-guide";

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "webette-guide-"));
  return {
    root,
    write: (name: string, text: string) => Bun.write(join(root, name), text),
    read: (locale: "fr" | "en") => siteGuide({ root, locale }),
    [Symbol.dispose]() { rmSync(root, { recursive: true, force: true }); },
  };
}

test("a private guide can use one language or a folder for each translation", async () => {
  using f = fixture();
  expect(await f.read("fr")).toEqual([]);
  await f.write("_guide/fr/10 Dernier.md", "# Le nom\r\n\r\nVotre logo.");
  await f.write("_guide/fr/2 Film.md", "L’affiche.");
  await f.write("_guide/fr/.private.md", "Private");
  await f.write("_guide/fr/draft.txt", "Draft");
  await f.write("_guide/fr/large.md", "x".repeat(65537));
  const fr = [{ title: "Film", body: "L’affiche." }, { title: "Le nom", body: "Votre logo." }];
  expect(await f.read("fr")).toEqual(fr);
  expect(await f.read("en")).toEqual(fr);
  await f.write("_guide/Guide.md", "Shared page.");
  expect(await f.read("en")).toEqual([{ title: "Guide", body: "Shared page." }]);
  await f.write("_guide/en/01 Start.md", "# Begin\n\nOne folder.");
  expect(await f.read("en")).toEqual([{ title: "Begin", body: "One folder." }]);
  expect(await f.read("fr")).toEqual(fr);
});

test("a linked guide or translation cannot stand in for local instructions", async () => {
  using f = fixture();
  using other = fixture();
  await other.write("01 Secret.md", "Private");
  symlinkSync(other.root, join(f.root, "_guide"), "junction");
  expect(await f.read("en")).toEqual([]);
  rmSync(join(f.root, "_guide"));
  await f.write("_guide/ignored.txt", "Skip");
  symlinkSync(other.root, join(f.root, "_guide/en"), "junction");
  if (process.platform !== "win32") {
    symlinkSync(join(other.root, "01 Secret.md"), join(f.root, "_guide/Secret.md"));
  }
  expect(await f.read("en")).toEqual([]);
});
