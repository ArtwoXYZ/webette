import { expect, test } from "bun:test";
import { setLocale } from "./i18n";
import { describe, explain, reactionFor } from "./journal";

test("Bebette reacts to completed site changes, never to the wording of a log entry", () => {
  const success = (params: Record<string, unknown>, warnings = false) => reactionFor({ messageKey: "build.success", params }, warnings);
  expect(success({ first: true, added: 5 })).toBe("first");
  expect(success({ added: 1 })).toBe("new");
  expect(success({ added: 0, removed: 1 })).toBe("removed");
  expect(success({ added: 0, removed: 0 })).toBeNull();
  expect(success({}, true)).toBe("warning");
  expect(success({ entries: 100 })).toBe("large");
  expect(reactionFor({ messageKey: "build.failed" })).toBe("failure");
  expect(reactionFor({ messageKey: "serve.rebuildError" })).toBe("failure");
  expect(reactionFor({ messageKey: "build.started", params: { added: 1 } })).toBeNull();
});

test("the console journal describes actions on the console", () => {
  for (const locale of ["fr", "en"] as const) {
    setLocale(locale);
    const stop = describe({ messageKey: "serve.stopHint" });
    expect(stop).toContain("Stop");
    expect(describe({ messageKey: "build.done", params: { durationMs: 24 } })).toContain("24");
    expect(stop).not.toContain("Ctrl+C");
    const port = describe({ messageKey: "serve.portInUse", params: { port: 4174 } });
    expect(port).toContain("4174");
    expect(port).toContain(locale === "fr" ? "Aperçu" : "Preview");
    expect(port).not.toContain("--port");
    const route = explain({ kind: "duplicateRoute", route: "/photos/", source: "02 Album" });
    expect(route.title).toContain("/photos/");
    expect(route.hint).toContain("02 Album");
    expect(route.hint).toContain("webette.config.ts");
    const missing = explain({ kind: "missingTemplates", path: "_templates" });
    expect(missing.title).toContain("_templates");
    expect(missing.hint).toContain(locale === "fr" ? "Tutoriel" : "Tutorial");
    const start = describe({ messageKey: "build.started", params: { rootDir: "C:\\Users\\Anna\\My site" } });
    expect(start).toContain("My site");
    expect(start).not.toContain("Anna");
    const error = describe({ messageKey: "serve.rebuildError", params: { error: "Missing template" } });
    expect(error).toContain("Missing template");
    const location = describe({ messageKey: "serve.rebuildError", level: "error",
      params: { template: "_templates/layout/index.hbs", line: 8, error: "Parse error" } });
    expect(location).toContain("_templates/layout/index.hbs");
    expect(location).toContain(locale === "fr" ? "ligne 8" : "line 8");
    expect(location).not.toContain("Parse error");
  }
});
