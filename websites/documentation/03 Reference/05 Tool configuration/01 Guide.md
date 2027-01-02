# Tool configuration

`webette.tool.ts` supplies shared values for sites built with one installation. For templates, plugins and sorting on a single site, open [webette.config.ts](/reference/site-configuration/#minimal-file).

To change the preview port for one site, use [site settings](/reference/site-settings/#preview). For one run, use the [CLI’s `--port` option](/reference/command-line/#start-a-preview). Change `webette.tool.ts` to set the default port across sites.

## Which file loads?

If set, `WEBETTE_TOOL_CONFIG` selects the file. Give an absolute path or a path relative to the terminal’s working directory. Otherwise, the engine looks for `webette.tool.ts` in this order.

1. The tool folder, if the caller specified one.
2. The current working directory of the process.
3. The engine package.

If no file is found, the engine uses its defaults. Selecting a site in the webette console leaves the app’s working directory unchanged. The console doesn’t show the path to `webette.tool.ts`. To specify a particular file, set `WEBETTE_TOOL_CONFIG` to its absolute path before launching webette.

The first file found must provide an object as its default export. Missing keys inherit the engine’s built-in defaults. This example selects a free port and English logs.

```ts
export default {
  logging: { level: "info", locale: "en", dirName: ".webette" },
  serve: { port: 0, liveReloadIntervalMs: 1000, watcherDebounceMs: 300 },
  build: {
    outputDirName: "_public",
    overwrite: "replace-files",
    includeDrafts: true,
    generateIndex: true,
    protectAssets: true,
  },
};
```

## Logging

`logging.dirName` names the folder for [logs](/reference/logging/#log-file) inside each site. `level` sets the minimum severity, in ascending order `debug`, `info`, `warn`, `error`. The built-in level is `info`.

`locale` accepts `en` or `fr` and otherwise follows the system language. `WEBETTE_LANG` takes priority.

## Serve

| Key in `serve` | Built-in value and effect |
| --- | --- |
| `port` | `4174`. Use `0` to pick a free port. |
| `liveReloadIntervalMs` | `1000`. Maximum wait before the next check. A successful build refreshes the page immediately. |
| `watcherDebounceMs` | `150`. Delay in milliseconds to group several quick saves. |

`build.includeDrafts` defaults to `true` and only affects the preview. [Flags for serve](/reference/command-line/#start-a-preview) can override this for one session.

## Build and existing files

`build.outputDirName` defaults to `"_public"`. Dedicate two separate folders to the build output and the log. Keep originals elsewhere.

| `build.overwrite` | If the output folder exists |
| --- | --- |
| `"none"` | Refuse to replace it. |
| `"replace-all"` | Built-in default. Prepare the new version alongside it, then switch folders on success. |
| `"replace-files"` | Update files in place after rendering and remove obsolete output. |

**Test** creates its own temporary folder in `.webette` even if `overwrite` is `"none"`. **Publish** uses the files from the last build in the folder named by `build.outputDirName`.

The folder chosen with `logging.dirName` also holds the local model (`build/model`), the last build’s inventory (`build/files.json`) and model-only exports (`export`). If you change this setting, [move your history too](/reference/model-and-history/#move-to-another-computer).

## Other build options

- `generateIndex`, `prettyPrint` and `protectAssets` are on by default. They create indexes, format HTML and hide asset directory listings. A file remains accessible by its URL.
- `writeHtaccess` and `writeNginxSample` are off in the built-in defaults. They produce [server configuration files](/features/sitemap-and-server-settings/#server-files).
- `includeDrafts` controls the preview. Even with `true`, a build outside preview mode leaves out drafts.
- By default `exportModel.only` is `false` and `readContent` is `true`. With `exportModel.only: true` the build stops after exporting the model. Setting `readContent: false` also forces a model-only export, this time without block content. Both leave existing HTML in place. [Compare the CLI options](/reference/command-line/#export-data).

## Why is the port 4173?

In a clone, [the repository’s tool file](https://tangled.org/artwo.xyz/webette/blob/main/packages/engine/webette.tool.ts) selects `4173`, a `300` ms delay for grouping edits and `replace-files`. The Apache and Nginx options are off.

[App settings](/reference/site-settings/#where-are-my-choices-saved) can override the corresponding values for one site. [CLI](/reference/glossary/#cli) flags take precedence for one command.
