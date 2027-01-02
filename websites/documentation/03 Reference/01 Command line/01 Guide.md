# Command line (CLI)

The webette app and [CLI](/reference/glossary/#cli) use the same [engine](/reference/glossary/#engine). **Test** corresponds to `serve` and **Build** to `build`. These commands use the CLI from the repository. You can run them without installing the desktop app.

## Choose the folder

[Install Git and Bun and clone the repository](/developers/first-site/#install-the-engine). Keep your terminal in `webette`.

You can keep your site anywhere. In the examples, replace `/path/to/my-site` with the path to the folder containing `webette.config.ts`. Keep the quotes around paths with spaces.

Use a full path or a path relative to the terminal’s working folder. Without a path, `serve` and `build` use the current folder.

## Start a preview

```sh
bun run packages/engine/src/cli.ts serve "/path/to/my-site" --port 0
```

Open the address printed by the command. Save an edit to refresh the page. Press **Ctrl+C** to stop the server.

| `serve` option | Effect |
| --- | --- |
| `--port 0` | Pick a free port. Use a number from 1 to 65,535 to request that specific port. |
| `--include-drafts` | Include drafts, as the preview does by default. |
| `--no-include-drafts` | Hide drafts. Only use one of the two draft options. |
| `--share` | Allow other devices on your network to open the preview. By default only this computer can reach it. |

On a trusted network, combine `--share` and `--no-include-drafts` to show work in progress. [Unlisted pages](/features/draft-ignore-and-unlisted/#share-a-page-by-address) remain accessible by address.

`serve` uses a temporary folder inside `.webette`. Your preview leaves the last build in `_public` intact. If you [enabled sharing](/reference/site-settings/#search-and-filters), you can also open `/webette.json` in the preview.

## Build the site

```sh
bun run packages/engine/src/cli.ts build "/path/to/my-site"
```

webette writes the files ready to upload to `my-site/_public`. The page for **My entry** is in `my-collection/my-entry/index.html`. To publish, [upload the contents of `_public`](/cookbook/publish-a-folder/#upload-to-a-web-host) to your host.

`build` excludes drafts. The `--include-drafts` and `--no-include-drafts` options are for `serve` only.

webette saves the [local model](/reference/model-and-history/#find-entries-and-indexes) in `.webette/build/model`. Once the files are in place, it calls [onBuilt](/reference/write-a-plugin/#onbuilt) if a plugin defines it.

## Export data

```sh
bun run packages/engine/src/cli.ts build "/path/to/my-site" --export-model-only
```

To inspect the site data without rendering pages, choose one of the following options. Both write to `.webette/export`. The pages and [dates of your last build](/reference/model-and-history/#trace-a-change) stay intact.

| Option | What the plugin receives | Model contents |
| --- | --- | --- |
| `--export-model-only` | `ctx.modelOnly` is `true` | Structure and block content with the usual settings. |
| `--skip-content` | `ctx.modelOnly` is `true` and `ctx.readContent` is `false` | Structure alone. |

webette still calls `onInit`, `onScan`, `onResolved`, `transformBlock` and `transformEntry` for the relevant items. A [plugin](/reference/write-a-plugin/#hook-order) should check `ctx.readContent` before reading a block’s text.

The build stops after the JSON export. It skips `extendTemplates`, `onGeneratePages` and `onBuilt`.

Run a full build to refresh the site.

## Build from a script

To run the same build from a Bun script, create a file called `build.ts`. Adapt both paths in this example. The import points to the engine and `site` points to your site folder.

```ts
import { build, createProjectLogger } from "/path/to/webette/packages/engine/src/index.ts"

const site = "/path/to/my-site"
const logger = await createProjectLogger(site, "build", false)
const result = await build(site, { verbose: false }, logger)
console.log(result.pages, result.draftsSkipped)
console.log(result.outputDir, result.exportDir)
```

Open a terminal in the folder containing the script and run `bun build.ts`. The script prints the page count, the number of drafts left out and the paths to the built site (`outputDir`) and the local model (`exportDir`). For a model-only export, `outputDir` is `null`.

## Help and diagnostics

```sh
bun run packages/engine/src/cli.ts help
bun run packages/engine/src/cli.ts --version
```

`-h` and `--help` also show help. Add `-v` or `--verbose` to a failing command for [detailed logs](/reference/logging/#terminal).

## Local API

`api --port 0` starts the local control service. It can start builds and change files. The preceding commands work on their own. To write a client, see the [local API protocol](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md).
