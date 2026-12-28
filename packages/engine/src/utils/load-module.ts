/**
 * Load local TS/ESM modules without keeping stale imports during serve.
 * Cache the bundle, not just the entry file's mtime. A config can import
 * another file, and many editors save by replacing the file in place.
 */
import { mkdtemp, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { pathToFileURL } from "node:url";

// The generated bundle runs in a temporary directory. Resolve module-local file
// references before bundling so imported helpers retain their own source paths.
const sourceLocations: Bun.BunPlugin = {
  name: "webette-source-locations",
  setup(builder) {
    builder.onLoad({ filter: /\.[cm]?[jt]sx?$/ }, async ({ path: file, loader }) => {
      if (loader !== "js" && loader !== "jsx" && loader !== "ts" && loader !== "tsx") return;
      const source = await Bun.file(file).text();
      if (!source.includes("import.meta")) return;
      const transpiler = new Bun.Transpiler({
        target: "bun", loader,
        define: {
          "import.meta.url": JSON.stringify(pathToFileURL(file).href),
          "import.meta.path": JSON.stringify(file),
          "import.meta.filename": JSON.stringify(file),
          "import.meta.dir": JSON.stringify(path.dirname(file)),
          "import.meta.dirname": JSON.stringify(path.dirname(file)),
          "import.meta.file": JSON.stringify(path.basename(file)),
        },
      });
      return { contents: transpiler.transformSync(source), loader: "js" };
    });
  },
};

// Retain the last bundle per file. A size or timestamp alone misses edits to imports.
const cache = new Map<string, { source: string; value: unknown }>();

type Module = Record<string, unknown>;

export async function loadDefaultExportFresh<T = unknown>(filePath: string): Promise<T> {
  const mod = await loadModuleFresh(filePath);
  if (!("default" in mod)) throw new Error(`Failed to load ${filePath}: Missing default export`);
  return mod.default as T;
}

export async function loadModuleFresh(filePath: string): Promise<Module> {
  const absolute = path.resolve(filePath);
  if (!(await stat(absolute)).isFile()) throw new Error(`Expected a module file: ${absolute}`);
  const result = await Bun.build({
    entrypoints: [absolute],
    format: "esm",
    target: "bun",
    splitting: false,
    plugins: [sourceLocations],
    throw: false,
  });
  const entry = result.outputs.find((output) => output.kind === "entry-point");
  if (!result.success || !entry) {
    const details = result.logs.map((log) => {
      const at = log.position;
      return at ? `${at.file}:${at.line}:${at.column} ${log.message}` : log.message;
    }).join("\n");
    throw new Error(`Failed to load ${absolute}: ${details || "no entry point"}`);
  }

  const source = await entry.text();
  const cached = cache.get(absolute);
  if (cached?.source === source) return cached.value as Module;

  // A unique path avoids Bun's module cache and data URL size limits.
  const directory = await mkdtemp(path.join(tmpdir(), "webette-"));
  try {
    const output = path.join(directory, "module.mjs");
    await writeFile(output, source);
    const mod = await import(pathToFileURL(output).href);
    cache.set(absolute, { source, value: mod });
    return mod;
  } catch (error) {
    throw new Error(`Failed to load ${absolute}: ${error}`, { cause: error });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
