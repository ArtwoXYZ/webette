/** A small, disposable site with real templates for end-to-end engine tests. */
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, createPreviewBuilder, type BuildOptions, type PreviewOptions } from "./build";
import { Logger } from "../logging/logger";

export const testLogger = new Logger({ locale: "en", scope: "test", minLevel: "error" });

function filesAt(output: string, model: string) {
  return {
    output, model,
    read: (file: string) => fs.readFileSync(join(output, file), "utf8"),
    readModel: (file: string) => fs.readFileSync(join(model, file), "utf8"),
    exists: (file: string) => fs.existsSync(join(output, file)),
  };
}

export function testSite(files: Record<string, string | Uint8Array> = {}) {
  const previous = process.env.WEBETTE_TOOL_CONFIG;
  const root = fs.mkdtempSync(join(tmpdir(), "webette-site-"));
  const output = join(root, "_public");
  const write = (name: string, value: string | Uint8Array = "") => {
    const file = join(root, name);
    fs.mkdirSync(join(file, ".."), { recursive: true });
    fs.writeFileSync(file, value);
  };
  for (const [name, value] of Object.entries({
    "webette.config.ts": 'export default { site: { title: "Test" }, templates: { root: "_templates" } }',
    "_templates/wrapper/wrapper.hbs": '<!doctype html><html><head><title>{{site.title}}</title></head><body>{{> (lookup . "layoutName")}}</body></html>',
    "_templates/layout/index.hbs": "{{#each collections}}{{name}}{{#each entries}}{{name}}{{/each}}{{/each}}{{#each rootEntries}}{{name}}{{/each}}",
    "_templates/layout/post.hbs": "<h1>{{entry.name}}</h1>{{#each blocks}}{{{content.html}}}{{/each}}",
    "_templates/layout/not-found.hbs": "Page missing",
    "_templates/layout/access-forbidden.hbs": "No access",
    ...files,
  })) write(name, value);
  return {
    root, write, ...filesAt(output, join(root, ".webette/build/model")),
    preview: async (options?: Partial<PreviewOptions>) => {
      const session = await createPreviewBuilder(root, { verbose: false, ...options }, testLogger);
      return { ...session, ...filesAt(session.outputDir, session.exportDir) };
    },
    build: (options?: Partial<BuildOptions>) => build(root, { verbose: false, ...options }, testLogger),
    configure: (config: object) => write("webette.config.ts", `export default ${JSON.stringify({ templates: { root: "_templates" }, ...config })};`),
    tool: (config: object) => {
      write("_tool.ts", `export default ${JSON.stringify(config)};`);
      process.env.WEBETTE_TOOL_CONFIG = join(root, "_tool.ts");
    },
    [Symbol.dispose]() {
      if (previous === undefined) delete process.env.WEBETTE_TOOL_CONFIG;
      else process.env.WEBETTE_TOOL_CONFIG = previous;
      fs.rmSync(root, { recursive: true, force: true });
    },
  };
}

export async function cli(args: string[], cwd: string, env: Record<string, string> = {}) {
  const child = Bun.spawn([process.execPath, join(import.meta.dir, "../cli.ts"), ...args], {
    cwd, env: { ...process.env, ...env }, stdout: "pipe", stderr: "pipe", timeout: 5000,
  });
  const [code, stdout, stderr] = await Promise.all([
    child.exited, new Response(child.stdout).text(), new Response(child.stderr).text(),
  ]);
  return { code, stdout, stderr };
}
