# Command line (CLI)

`webette <command> [folder] [options]`

| Command | Result | App |
| --- | --- | --- |
| [`serve`](#start-a-preview) | Temporary preview with drafts | **Test** |
| [`build`](#build-the-site) | Site without drafts in `_public` | **Build** |
| [`build --export-model-only`](#export-data) | JSON model in `.webette/export` | — |

## Choose the folder

Run these commands from the [webette repository](/developers/first-site/#install-the-engine) root after `bun install --frozen-lockfile`. Replace `/path/to/site` with the absolute or relative path to the folder containing `webette.config.ts`. The default is the current folder.

## Start a preview

```sh
bun run packages/engine/src/cli.ts serve "/path/to/site" --port 0
```

The terminal prints the preview URL. The preview updates on save. **Ctrl+C** stops the server. Preview files live in a temporary folder in `.webette`. The contents of `_public` stay intact.

| Option for `serve` | Effect |
| --- | --- |
| `--port 0` | Free port. Specify a number from 1 to 65535 to use a particular port. |
| `--include-drafts` | Show drafts (default). |
| `--no-include-drafts` | Hide drafts. |
| `--share` | Allow other devices on the local network to open the preview. |

Only use `--share` on trusted networks. Even with `--no-include-drafts`, [unlisted pages](/features/draft-ignore-and-unlisted/#share-a-page-by-address) are accessible by URL.

## Build the site

```sh
bun run packages/engine/src/cli.ts build "/path/to/site"
```

`build` replaces the contents of `_public`, saves the [local model](/reference/model-and-history/) in `.webette/build/model` and calls [`onBuilt`](/reference/write-a-plugin/#onbuilt).

## Export data

```sh
bun run packages/engine/src/cli.ts build "/path/to/site" --export-model-only
```

| Option for `build` | `.webette/export` | `ctx.modelOnly` | `ctx.readContent` |
| --- | --- | --- | --- |
| `--export-model-only` | Structure and block content | `true` | `true` by default |
| `--skip-content` | Structure only | `true` | `false` |

Both options preserve `_public` and the dates from the last build. [Hooks](/reference/write-a-plugin/#hook-order) stop before `extendTemplates`, `onGeneratePages` and `onBuilt`.

## Build the site from a script

```ts
import { build, createProjectLogger } from "/path/to/webette/packages/engine/src/index.ts"

const site = "/path/to/site"
const logger = await createProjectLogger(site, "build", false)
const result = await build(site, { verbose: false }, logger)
console.log(result.pages, result.draftsSkipped)
console.log(result.outputDir, result.exportDir)
```

`result.pages` · page count\
`result.draftsSkipped` · number of drafts skipped\
`result.outputDir` · output folder or `null` for a model-only export\
`result.exportDir` · JSON model folder

## Help and diagnostics

```sh
bun run packages/engine/src/cli.ts help
bun run packages/engine/src/cli.ts --version
```

`-h`, `--help` · help\
`-v`, `--verbose` · [detailed log](/reference/logging/#terminal)

## Local API

`api --port 0` starts the local service on a free port. It can edit site files and build the site. [API protocol](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md)
