import { afterEach, describe, expect, test } from "bun:test";
import { buildTime, setLocale, t } from "./i18n";

afterEach(() => setLocale("en"));

describe("app i18n", () => {
  test("switches the active catalog immediately", () => {
    setLocale("fr");
    expect(t("label.settings")).toBe("Réglages");

    setLocale("en");
    expect(t("label.settings")).toBe("Settings");
  });

  test("interpolates translated messages", () => {
    setLocale("fr");
    expect(t("build.completed", { duration: buildTime(1400) })).toMatch(/^Site généré en 1,4\ss$/);
    expect(buildTime(43)).toMatch(/^43\sms$/);
    setLocale("en");
    expect(buildTime(1280)).toMatch(/^1\.3\ss(ec)?$/);
  });

  test("translates stable API error codes", () => {
    setLocale("fr");
    expect(t("api.invalid_root_dir")).toBe(
      "Dossier introuvable. Vérifiez son emplacement."
    );
  });
});
