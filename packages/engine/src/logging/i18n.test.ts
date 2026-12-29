/** Messages can be displayed in a different language from the one used to write the log. */
import { expect, spyOn, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import en from "../../locales/en/logs.json";
import fr from "../../locales/fr/logs.json";
import { cli, testSite } from "../core/test-site";
import { Logger } from "./logger";

test("the English and French catalogs accept the same journal fields", () => {
  const tokens = (message: string) => (message.match(/\{\w+\}/g) ?? []).sort();
  expect(Object.keys(fr).sort()).toEqual(Object.keys(en).sort());
  for (const key of Object.keys(en) as (keyof typeof en)[]) {
    expect(tokens(fr[key]), key).toEqual(tokens(en[key]));
  }
});

test("help follows the terminal, then the tool setting, then WEBETTE_LANG", async () => {
  using site = testSite();
  site.tool({});
  const env = { WEBETTE_LANG: "", LC_ALL: "", LC_MESSAGES: "", LANG: "fr_CA.UTF-8" };
  const help = async (overrides = {}) => {
    const { code, stdout } = await cli(["--help"], site.root, { ...env, ...overrides });
    expect(code).toBe(0);
    return stdout;
  };
  expect(await help()).toContain("Ce sont vos dossiers qui organisent votre site web.");
  expect(await help({ LC_MESSAGES: "en_GB" })).toContain("Your folders already know what your website wants to be.");
  expect(await help({ LC_ALL: "fr_BE", LC_MESSAGES: "en" })).toContain(fr["cli.tagline"]);
  site.tool({ logging: { locale: "en" } });
  expect(await help()).toContain(en["cli.tagline"]);
  expect(await help({ WEBETTE_LANG: "fr-CH" })).toContain(fr["cli.tagline"]);
}, 15000);

test("invalid options are explained in the requested language", async () => {
  using site = testSite();
  site.tool({});
  const env = { WEBETTE_LANG: "fr" };
  const error = async (flag: string) => {
    const { code, stderr } = await cli(["serve", flag], site.root, env);
    expect(code).toBe(1);
    return stderr;
  };
  expect(await error("--port")).toContain("Indiquez un nombre après --port");
  expect(await error("--partager")).toContain("Vérifiez l’option « --partager »");
  expect(await error("--share=on")).toContain("Vérifiez l’option « --share »");
}, 10000);

test("a compact preview keeps build steps in the journal and warnings on screen", () => {
  using site = testSite();
  const logFilePath = join(site.root, "logs.jsonl");
  const logger = new Logger({ locale: "fr", scope: "webette.cli.serve", logFilePath, compact: true });
  const info = spyOn(console, "info").mockImplementation(() => {});
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  try {
    logger.child("build").info("build.success", { path: "_public" });
    logger.child("build").warn("scan.collectionEmpty", { collection: "Notes", path: "01 Notes" });
    logger.child("serve").info("serve.rebuildSuccess", { version: 123 });
    expect(info).toHaveBeenCalledTimes(1);
    expect(info.mock.calls[0]?.[0]).toContain("Aperçu mis à jour.");
    expect(warn.mock.calls[0]?.[0]).toContain("Notes");
    const log = readFileSync(logFilePath, "utf8").trim().split("\n").map(line => JSON.parse(line));
    expect(log.map(entry => entry.messageKey)).toEqual(["build.success", "scan.collectionEmpty", "serve.rebuildSuccess"]);
    expect(log[2].params.version).toBe(123);
  } finally {
    info.mockRestore();
    warn.mockRestore();
  }
});
