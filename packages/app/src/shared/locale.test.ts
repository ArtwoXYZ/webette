import { expect, test } from "bun:test";
import { desktopLocale, normalizeLocale } from "./locale";

test("the desktop respects the saved language and the system message locale", () => {
  const french = { LANG: "fr_FR.UTF-8" };
  expect(desktopLocale("en", french)).toBe("en");
  expect(desktopLocale("fr", { LC_ALL: "en_GB" })).toBe("fr");
  expect(desktopLocale(undefined, french)).toBe("fr");
  expect(desktopLocale(null, { ...french, LC_MESSAGES: "en_CA" })).toBe("en");
  expect(desktopLocale(null, { LC_ALL: "fr_CA", LC_MESSAGES: "en" })).toBe("fr");
  expect(desktopLocale("bad", { LANG: "fr_BE.UTF-8@euro" })).toBe("fr");
});

test("a missing or neutral locale leaves first launch to the webview", () => {
  expect(desktopLocale(undefined, {})).toBeNull();
  expect(desktopLocale(null, { LANG: "C.UTF-8" })).toBeNull();
  expect(normalizeLocale("fr-CH")).toBe("fr");
  expect(normalizeLocale("FR")).toBe("fr");
  expect(normalizeLocale("friend")).toBe("en");
  expect(normalizeLocale("it")).toBe("en");
});
