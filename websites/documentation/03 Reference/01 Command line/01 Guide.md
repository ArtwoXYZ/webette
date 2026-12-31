# Command line (CLI)

The webette app and [CLI](/reference/glossary/#cli) use the same [engine](/reference/glossary/#engine). **Test** corresponds to `serve` and **Build** to `build`. These commands use the CLI from the repository. You can run them without installing the desktop app.

## Choose the folder

[Install Git and Bun and clone the repository](/developers/first-site/#install-the-engine). Keep your terminal in `webette`.

These commands assume your site folder is called `my-site` and sits alongside the `webette` repository, as in the [developer course](/developers/first-site/).

To work on another site, replace `../my-site` with your site path. Put quotes around paths containing spaces. Without a path, `serve` and `build` use the current folder.

## Start a preview

```sh
bun run packages/engine/src/cli.ts serve ../my-site --port 0
```

Open the address printed by the command. Save an edit to refresh the page. Press **Ctrl+C** to stop the server.

| `serve` option | Effect |
| --- | --- |
| `--port 0` | Pick a free port. Use a number from 1 to 65,535 to request that specific port. |
| `--include-drafts` | Include drafts, as the preview does by default. |
| `--no-include-drafts` | Hide drafts. Only use one of the two draft options. |
| `--share` | Allow other devices on your network to open the preview. By default only this computer can reach it. |

On a trusted network, combine `--share` and `--no-include-drafts` to show work in progress. [Unlisted pages](/features/draft-ignore-and-unlisted/#share-a-page-by-address) remain accessible by address.

Even with `--share`, the preview server blocks requests to `/_model/`, including those from other devices. This protection belongs to webette’s server. If you upload `_public` as it stands, your web host may serve the JSON files.

## Build the site

```sh
bun run packages/engine/src/cli.ts build ../my-site
```

A full build writes to `../my-site/_public` by default, excludes drafts and calls [onBuilt](/reference/write-a-plugin/#onbuilt) if a plugin defines it. The folder contains both pages and local data. To publish without the webette app, [prepare a copy with Bun](#prepare-a-public-copy-with-bun).

## Export data

```sh
bun run packages/engine/src/cli.ts build ../my-site --export-model-only
```

Both options below replace [`_model`](/reference/model-and-history/#find-entries-and-indexes) and leave existing HTML files in place. Choose one to put at the end of the command.

| Option | What the plugin receives | Model contents |
| --- | --- | --- |
| `--export-model-only` | `ctx.modelOnly` is `true` | Structure and block content with the usual settings. |
| `--skip-content` | `ctx.modelOnly` is `true` and `ctx.readContent` is `false` | Structure alone. |

> [!NOTE]
> For an entry containing text, `--skip-content` can change `updatedAt` twice, once on export and again when the next build reads the text. To inspect structure alone while preserving [the site’s dates](/reference/model-and-history/#trace-a-change), work on a copy.

webette still calls `onInit`, `onScan`, `onResolved`, `transformBlock` and `transformEntry` for the relevant items. A [plugin](/reference/write-a-plugin/#hook-order) should check `ctx.readContent` before reading a block’s text.

The build stops after the JSON export. It skips `extendTemplates`, `onGeneratePages` and `onBuilt`.

Run a full build to refresh the site.

## Prepare a public copy with Bun

The CLI has no publishing command. The engine’s `buildPublic` function prepares the same copy as [Host → Prepare a copy](/cookbook/publish-a-folder/#prepare-a-copy). It works from the sources, even if you haven’t run `build`.

With the course folders, save this script as `work/publish.ts`, alongside `webette` and `my-site`.

```ts
import { join } from "node:path"
import { buildPublic, createProjectLogger } from "./webette/packages/engine/src/index.ts"

const site = join(import.meta.dir, "my-site")
const destination = join(import.meta.dir, "upload")
const logger = await createProjectLogger(site, "publish", false)

await buildPublic(site, destination, logger)
```

Run the script from the `webette` repository.

```sh
bun ../publish.ts
```

A new `work/upload` folder contains `index.html` and the files to send. If the folder exists, even if it’s empty, the copy fails and leaves it untouched. Choose a new name for the next copy. Keep the destination outside the site.

`buildPublic` omits drafts, `_model`, template sources, plugins, webette configuration files, hidden files, `.log` files and the server files `.htaccess` and `nginx.conf`. This operation skips `onBuilt`. Check the contents before [sending them to your host](/cookbook/publish-a-folder/#upload-to-a-web-host).

## Help and diagnostics

```sh
bun run packages/engine/src/cli.ts help
bun run packages/engine/src/cli.ts --version
```

`-h` and `--help` also show help. Add `-v` or `--verbose` to a failing command for [detailed logs](/reference/logging/#terminal).

## Local API

`api --port 0` starts the local control service. It can start builds and change files. The preceding commands work on their own. To write a client, see the [local API protocol](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md).
