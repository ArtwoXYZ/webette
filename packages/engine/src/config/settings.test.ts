/** The console writes local data only and respects changes made outside the app. */
import { expect, test } from "bun:test";
import { readFileSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { startApiServer } from "../core/api";
import { cli, testLogger, testSite } from "../core/test-site";
import { serve } from "../core/serve";
import type { SettingsSnapshot } from "./settings";

async function consoleApi(rootDir: string) {
  const api = await startApiServer({ port: 0 }, testLogger);
  return {
    async request(edit?: unknown, expected = 200) {
      const result = await fetch(`http://127.0.0.1:${api.port}/settings`, {
        method: "POST", body: JSON.stringify({ rootDir, edit }),
      });
      const json = await result.json() as { data: SettingsSnapshot; error?: string };
      expect(result.status, json.error).toBe(expected);
      return json.data;
    },
    [Symbol.asyncDispose]: () => api.stop(),
  };
}

test("all six groups survive a new process and undo restores inherited values", async () => {
  using site = testSite({
    "Posts/First/intro.txt": "# Headline",
    "Posts/Second/draft.webt": "",
    "Posts/Second/intro.txt": "Not ready",
    "_templates/layout/story.hbs": "<h1>{{site.title}}</h1>{{#each blocks}}{{{content.html}}}{{/each}}",
    "webette.config.ts": "// keep this comment\nimport { title } from './_title'; export default {site:{title}, templates:{root:'_templates'},pluginConfig:{foo:{internal:'private'}}};",
    "_title.ts": "export const title = 'Paper';",
  });
  const source = () => readFileSync(join(site.root, "webette.config.ts"), "utf8");
  const original = source();
  site.tool({ serve: { port: 5080 } });
  await using api = await consoleApi(site.root);
  const old = await api.request();
  expect(old.values.site!.title).toBe("Paper");
  expect(old.values.site!.publicModel).toBeFalse();
  expect(JSON.stringify(old)).not.toContain("private");
  expect(old.layouts).toContain("layout/story.hbs");
  const changes = {
    site: { title: "Journal", url: "https://example.net", lang: "fr", publicModel: true },
    templates: { layout: "layout/story.hbs" },
    build: { writeHtaccess: true, prettyPrint: false },
    serve: { port: 0, includeDrafts: false },
    markdown: { headingShift: 1, treatTxtAsMarkdown: true },
    images: { format: "jpeg", quality: 81 },
  };
  const saved = await api.request({ revision: old.revision, changes });
  expect(saved.overrides).toEqual(changes);
  expect(saved.canUndo).toBeTrue();
  expect(source()).toBe(original);
  const { code, stderr } = await cli(["build", "."], site.root);
  expect(code, stderr).toBe(0);
  expect(site.read("posts/first/index.html")).toContain("Journal");
  expect(site.read("posts/first/index.html")).toContain("<h2");
  expect(site.exists(".htaccess")).toBeTrue();
  expect(JSON.parse(site.read("webette.json")).site.title).toBe("Journal");
  const preview = await serve(site.root, { verbose: false }, testLogger);
  try {
    expect(preview.port).toBeGreaterThan(0);
    expect((await fetch(`http://127.0.0.1:${preview.port}/posts/second/`)).status).toBe(404);
  } finally { await preview.stop(); }
  await api.request({ revision: old.revision, changes }, 409);
  const restored = await api.request({ revision: saved.revision, undo: true });
  expect(restored.values).toEqual(old.values);
  site.write("_title.ts", "export const title = 'Ink';");
  expect((await api.request()).values.site!.title).toBe("Ink");
  expect(source()).toBe(original);
}, 20000);

test("reject invalid settings, unknown paths and stale writes before touching the site", async () => {
  using site = testSite();
  await using api = await consoleApi(site.root);
  const { revision } = await api.request();
  for (const changes of [
    { site: { url: "file:///etc" } }, { site: { title: "  " } }, { site: { lang: "?" } },
    { site: { publicModel: "yes" } },
    { templates: { layout: "../elsewhere.hbs" } }, { templates: { index: "layout/missing.hbs" } },
    { serve: { share: true } }, { serve: { port: "1000" } }, { serve: { port: 65536 } },
    { build: { outputDirName: "Posts" } }, { build: { writeHtaccess: 1 } },
    { images: { quality: 101 } }, { images: { format: "tiff" } },
    { plugins: {} }, JSON.parse('{"__proto__":{"unsafe":true}}'), [],
  ]) await api.request({ revision, changes }, 400);
  const file = Bun.file(join(site.root, "webette.settings.json"));
  expect(await file.exists()).toBeFalse();
  site.write("webette.settings.json", '{"site":{"title":"External change"}}');
  await api.request({ revision, changes: { site: { title: "Stale edit" } } }, 409);
  expect(JSON.parse(readFileSync(join(site.root, "webette.settings.json"), "utf8")).site.title).toBe("External change");
  site.write("webette.settings.json", '{"site":{"title":false}}');
  await expect(site.build()).rejects.toThrow("webette.settings.json");
});

test("clearing an override resumes inheritance and symlinked backups are refused", async () => {
  using site = testSite();
  await using api = await consoleApi(site.root);
  const { revision } = await api.request();
  const saved = await api.request({ revision, changes: { site: { title: "New" } } });
  const reset = await api.request({ revision: saved.revision, changes: { site: { title: null } } });
  expect(reset.values.site!.title).toBe("Test");
  expect(reset.overrides).toEqual({});
  using other = testSite();
  symlinkSync(join(site.root, ".webette"), join(other.root, ".webette"), "junction");
  await using unsafe = await consoleApi(other.root);
  await unsafe.request(undefined, 400);
});
