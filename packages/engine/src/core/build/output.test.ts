/** A failed build, or a request for the model alone, must not break a published site. */
import { expect, test } from "bun:test";
import { readdirSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { createProjectLogger } from "../../logging/logger";
import { testSite } from "../test-site";

const first = new Date("2025-01-02T03:04:05Z");
const next = new Date("2026-02-03T04:05:06Z");
const note = "Notes/Hello/start.md";
const html = "notes/hello/index.html";
const model = "entries/notes/hello.json";

test("replace-all saves the last successful pages and dates until the next render succeeds", async () => {
  using site = testSite({ [note]: "One" });
  site.tool({ build: { overwrite: "replace-all", writeNginxSample: true } });
  await site.build({ now: first });
  const before = site.read(html);
  const oldModel = site.readModel(model);
  site.write("_public/old-page.txt", "Remove me after success");
  site.write(note, "Two");
  site.write("_templates/layout/post.hbs", "{{#if}}");
  await expect(site.build({ now: next })).rejects.toThrow();
  expect(site.read(html)).toBe(before);
  expect(site.readModel(model)).toBe(oldModel);
  expect(site.exists("old-page.txt")).toBeTrue();
  site.write("_templates/layout/post.hbs", "{{#each blocks}}{{{content.html}}}{{/each}}");
  await site.build({ now: next });
  expect(site.read(html)).toContain("Two");
  expect(site.exists("old-page.txt")).toBeFalse();
  expect(JSON.parse(site.readModel(model))).toMatchObject({ createdAt: first.toISOString(), updatedAt: next.toISOString() });
  expect(await Bun.file(join(site.root, ".webette/build/nginx.conf")).text()).not.toContain(site.root);
  expect(readdirSync(site.root).filter(name => name.startsWith(".webette-build-"))).toEqual([]);
});

test("model-only and structure-only runs leave the pages and static files untouched", async () => {
  using site = testSite({ [note]: "One", "_templates/assets/logo.txt": "Old" });
  site.tool({ build: { overwrite: "replace-all" } });
  site.configure({ templates: { root: "_templates", assets: { dir: "assets", publicBase: "/static" } } });
  await site.build({ now: first });
  const before = site.read(html);
  site.write(note, "Two");
  site.write("_templates/assets/logo.txt", "New");
  for (const options of [{ exportModel: { only: true } }, { readContent: false }]) {
    await site.build(options);
    expect(site.read(html)).toBe(before);
    expect(site.read("static/logo.txt")).toBe("Old");
    expect(await Bun.file(join(site.model, model)).exists()).toBeTrue();
  }
});

test("refuse destinations that overlap templates, logs, internal folders or escape the output", async () => {
  using site = testSite({ [note]: "Important", "_templates/assets/ok.txt": "Hi" });
  site.tool({ build: { overwrite: "replace-all" } });
  for (const invalid of ["../Notes", "/../Notes", "/images/../../Notes", "/.", "/_model", "C:\\outside"]) {
    site.configure({ templates: { root: "_templates", assets: { dir: "assets", publicBase: invalid } } });
    await expect(site.build()).rejects.toThrow();
    expect(await Bun.file(join(site.root, note)).text()).toBe("Important");
  }
  for (const key of ["images", "video", "audio"]) {
    site.configure({ [key]: { outputDir: "../Notes" } });
    await expect(site.build()).rejects.toThrow();
  }
  site.configure({});
  for (const outputDirName of ["_templates", "_templates/web", ".git", ".webette", ".webette/logs"]) {
    site.tool({ build: { outputDirName } });
    await expect(site.build()).rejects.toThrow();
  }
});

test("refuse symlinks in output and log paths", async () => {
  using site = testSite({ [note]: "Important", "_public/old": "" });
  site.tool({ build: { overwrite: "replace-files" } });
  symlinkSync(join(site.root, "Notes"), join(site.output, "notes"), "junction");
  await expect(site.build()).rejects.toThrow();
  symlinkSync(join(site.root, "Notes"), join(site.root, ".webette"), "junction");
  await expect(createProjectLogger(site.root, "test", true)).rejects.toThrow();
  site.tool({ build: { outputDirName: ".webette/website" } });
  await expect(site.build()).rejects.toThrow();
});

test("none refuses an existing output, nested output folders stay out of the scan", async () => {
  using site = testSite({ [note]: "One" });
  site.tool({ build: { overwrite: "none", outputDirName: "out/site" } });
  await site.build();
  await expect(site.build()).rejects.toThrow();
  site.tool({ build: { overwrite: "replace-files", outputDirName: "out/site" } });
  await site.build();
  const data = await Bun.file(join(site.model, "site.json")).json();
  expect(data.collections.map((item: any) => item.slug)).toEqual(["notes"]);
});

test("failed incremental builds do not replace pages, model or assets and unchanged pages retain their date", async () => {
  using site = testSite({ [note]: "One", "_templates/assets/logo.txt": "Old" });
  site.tool({ build: { overwrite: "replace-files" } });
  site.configure({ templates: { root: "_templates", assets: { dir: "assets", publicBase: "/static" } } });
  await site.build({ now: first });
  const before = site.read(html);
  const oldModel = site.readModel(model);
  const date = Bun.file(join(site.output, html)).lastModified;
  await site.build({ now: next });
  expect(Bun.file(join(site.output, html)).lastModified).toBe(date);
  site.write("_templates/assets/logo.txt", "New");
  site.write(note, "Two");
  site.write("_templates/layout/post.hbs", "{{#if}}");
  await expect(site.build({ now: next })).rejects.toThrow();
  expect(site.read(html)).toBe(before);
  expect(site.readModel(model)).toBe(oldModel);
  expect(site.read("static/logo.txt")).toBe("Old");
});
