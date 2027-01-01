/** A typo must never turn a config error into a successful, empty build. */
import { expect, test } from "bun:test";
import { existsSync, readdirSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { cli, testSite } from "./test-site";

test("the CLI validates commands, folder and flags before it starts logging", async () => {
  using site = testSite();
  for (const args of [
    ["unsupported"], ["build", "missing"], ["build", ".", "extra"],
    ["build", ".", "--typo"], ["build", ".", "--share"], ["build", ".", "--port", "80"],
    ["serve", ".", "--port", "42abc"], ["api", "--port", "65536"],
    ["api", "--port"], ["api", "extra"], ["build", ".", "--include-drafts"],
  ]) {
    expect((await cli(args, site.root)).code, args.join(" ")).toBe(1);
  }
  expect(existsSync(join(site.root, "missing"))).toBeFalse();
  expect(existsSync(join(site.root, ".webette"))).toBeFalse();
  expect(site.exists(".")).toBeFalse();
}, 20000);

test("help and version work without a site", async () => {
  using site = testSite();
  for (const arg of ["--help", "-h", "--version"]) {
    const { code, stdout } = await cli([arg], site.root);
    expect(code).toBe(0);
    expect(stdout).toMatch(/\d+\.\d+\.\d+/);
  }
  expect(existsSync(join(site.root, ".webette"))).toBeFalse();
});

test("a broken site config cannot clear the output or replace the site title with defaults", async () => {
  using site = testSite({ "Notes/Hello/intro.md": "Welcome" });
  site.tool({ build: { overwrite: "replace-all" } });
  await site.build();
  expect(site.read("notes/hello/index.html")).toContain("Welcome");
  for (const config of ["export default {", "export const site = {}", "export default []", "export default null"]) {
    site.write("webette.config.ts", config);
    await expect(site.build()).rejects.toThrow("webette.config.ts");
    expect(site.read("index.html")).toContain("Test");
  }
});

test("bad tool config fails without running the default cleanup", async () => {
  using site = testSite({ "_public/keep.txt": "important" });
  for (const source of ["export default {", "export default { build: { overwrite: 'typo' } }", "export const build = {}"]) {
    site.write("_tool.ts", source);
    process.env.WEBETTE_TOOL_CONFIG = join(site.root, "_tool.ts");
    await expect(site.build()).rejects.toThrow();
    expect(site.read("keep.txt")).toBe("important");
  }
  process.env.WEBETTE_TOOL_CONFIG = join(site.root, "missing.ts");
  await expect(site.build()).rejects.toThrow("missing.ts");
  expect(site.read("keep.txt")).toBe("important");
});

test("an edit to an imported setting is visible in the next build", async () => {
  using site = testSite({
    "title.ts": 'export const title = "Blue";',
    "webette.config.ts": 'import { title } from "./title"; export default { site: { title }, templates: { root: "_templates" } };',
  });
  await site.build();
  expect(site.read("index.html")).toContain("Blue");
  site.write("title.ts", 'export const title = "Rose";');
  await site.build();
  expect(site.read("index.html")).toContain("Rose");
});

test("import.meta identifies the source folder, including in an imported helper", async () => {
  using site = testSite({
    "_settings/label.ts": 'export const title = import.meta.dir;',
    "webette.config.ts": 'import { title } from "./_settings/label"; export default { site: { title }, templates: { root: "_templates" } };',
  });
  await site.build();
  expect(site.read("index.html")).toContain(realpathSync(join(site.root, "_settings")));
});

test("entry layouts stay in their own collection when page names repeat", async () => {
  using site = testSite({
    "Welcome/Text.md": "Home page",
    "Letters/Welcome/Text.md": "A letter",
    "Photos/Welcome/Text.md": "A photograph",
    "_templates/layout/letter.hbs": "<h1>Letter layout</h1>",
    "_templates/layout/photo.hbs": "<h1>Photo layout</h1>",
  });
  site.configure({
    templates: { root: "_templates", custom: { entry: {
      "letters/welcome": "layout/letter.hbs",
      "photos/welcome": "layout/photo.hbs",
    } } },
  });
  await site.build();
  expect(site.read("letters/welcome/index.html")).toContain("Letter layout");
  expect(site.read("photos/welcome/index.html")).toContain("Photo layout");
  expect(site.read("welcome/index.html")).toContain("Home page");
});

test("the CLI exports separately and never enables drafts in build", async () => {
  using site = testSite({ "Public/start.md": "First", "Draft/text.md": "Secret", "Draft/draft.webt": "" });
  site.tool({ build: { includeDrafts: true } });
  expect((await cli(["build", "."], site.root)).code).toBe(0);
  expect(site.exists("draft")).toBeFalse();
  expect(site.exists("_model")).toBeFalse();
  const saved = site.readModel("root-entries/public.json");
  site.write("Public/start.md", "Edited");
  for (const flag of ["--export-model-only", "--skip-content"]) {
    expect((await cli(["build", ".", flag], site.root)).code).toBe(0);
    const exported = await Bun.file(join(site.root, ".webette/export/root-entries/public.json")).text();
    expect(exported.includes("Edited")).toBe(flag === "--export-model-only");
    expect(site.readModel("root-entries/public.json")).toBe(saved);
    expect(site.read("public/index.html")).toContain("First");
  }
}, 15000);

test.skipIf(process.platform === "win32")("the CLI removes previews on SIGINT and SIGTERM", async () => {
  using site = testSite({ "Draft/start.md": "Secret", "Draft/draft.webt": "", "_public/keep.txt": "Previous" });
  site.tool({ build: { overwrite: "none" } });
  for (const [signal, flag, status] of [["SIGINT", "--include-drafts", 200], ["SIGTERM", "--no-include-drafts", 404]] as const) {
    const child = Bun.spawn([process.execPath, join(import.meta.dir, "../cli.ts"), "serve", ".", flag, "--port", "0"], {
      cwd: site.root, stdout: "pipe", stderr: "pipe", timeout: 8000, killSignal: "SIGKILL",
    });
    try {
      let log = "";
      for await (const chunk of child.stdout) {
        log += new TextDecoder().decode(chunk);
        const port = log.match(/localhost:(\d+)/)?.[1];
        if (!port) continue;
        const response = await fetch(`http://127.0.0.1:${port}/draft/`);
        expect(response.status).toBe(status);
        await response.text();
        break;
      }
      expect(log).toContain("localhost:");
      child.kill(signal);
      expect(await child.exited).toBe(0);
      expect(readdirSync(join(site.root, ".webette")).some(name => name.startsWith("preview-"))).toBeFalse();
      expect(site.read("keep.txt")).toBe("Previous");
      expect(site.exists("draft")).toBeFalse();
    } finally {
      if (child.exitCode === null) child.kill("SIGKILL");
    }
  }
}, 20000);
