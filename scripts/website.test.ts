/** The same introduction in the console, the manual and the project pages. */
import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { getLocale, setLocale, t } from "../packages/app/src/web/i18n";

const root = resolve(import.meta.dir, "..");
const read = (file: string) => Bun.file(resolve(root, file)).text();

test("the English and French introductions agree with the console", async () => {
  const language = getLocale();
  try {
    for (const [locale, text, home] of [
      ["en", "Your folders already know what your website wants to be.", "index"],
      ["fr", "Ce sont vos dossiers qui organisent votre site web.", "fr/index"],
    ] as const) {
      setLocale(locale);
      expect(t("tagline")).toBe(text);
      expect(await read("docs/glossary.md")).toContain(text);
      expect(await read("websites/webette.org/" + home + "/01 hello.md")).toStartWith("# " + text);
      const welcome = locale === "fr" ? "01 Bienvenue.md" : "01 Welcome.md";
      expect(await read(`websites/documentation/${home}/${welcome}`)).toStartWith("# " + text);
      if (locale === "en") {
        for (const file of [
          "README.md", "docs/README.md",
          "packages/app/tutorial/index/02 welcome.md",
        ]) expect(await read(file)).toContain(text);
      }
    }
  } finally {
    setLocale(language);
  }
});

test("local README links lead to the files shown on Tangled", async () => {
  for (const document of ["README.md", "docs/README.md"]) {
    for (const [, href] of (await read(document)).matchAll(/\]\(([^)]+)\)/g)) {
      if (!href || href.startsWith("#") || href.startsWith("https:")) continue;
      const path = resolve(root, document, "..", decodeURIComponent(href.split("#")[0]!));
      expect(existsSync(path), document + " → " + href).toBe(true);
    }
  }
});
