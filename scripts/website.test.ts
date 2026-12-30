/** The same introduction in the console, the manual and the project pages. */
import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { getLocale, setLocale, t } from "../packages/app/src/web/i18n";
import { checkProjectLink } from "./check-sites";

const root = resolve(import.meta.dir, "..");
const read = (file: string) => Bun.file(resolve(root, file)).text();

test("links to another webette site keep the reader’s language and reach a public file", () => {
  const sites = new Map([
    ["doc.webette.org", { paths: new Set(["index.html", "fr/index.html"]) }],
    ["hub.webette.org", { paths: new Set(["assets/example.zip"]) }],
  ]);
  const follow = (href: string) => checkProjectLink(sites, "fr/index.html", new URL(href), true);
  follow("https://doc.webette.org/fr/");
  follow("https://hub.webette.org/assets/example.zip");
  follow("https://tangled.org/artwo.xyz/webette/tree/main");
  expect(() => follow("https://doc.webette.org/")).toThrow("Wrong language");
  expect(() => follow("https://doc.webette.org/fr/missing/")).toThrow("Missing destination");
  expect(() => follow("https://hub.webette.org/assets/missing.zip")).toThrow("Missing destination");
  expect(() => follow("http://doc.webette.org/fr/")).toThrow("Unexpected website");
  expect(() => follow("https://docs.webette.org/fr/")).toThrow("Unexpected website");
  expect(() => follow("https://tangled.org/artwo.xyz/webette/tree/dev")).toThrow("development branch");
});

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
  for (const document of ["README.md", "README.fr.md", "docs/README.md", "docs/websites.md", "docs/versioning.md"]) {
    for (const [, href] of (await read(document)).matchAll(/\]\(([^)]+)\)/g)) {
      if (!href || href.startsWith("#") || href.startsWith("https:")) continue;
      const path = resolve(root, document, "..", decodeURIComponent(href.split("#")[0]!));
      expect(existsSync(path), document + " → " + href).toBe(true);
    }
  }
});
