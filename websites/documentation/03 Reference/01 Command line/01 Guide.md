# Command line (CLI)

The console and [CLI](/reference/glossary/#cli) use the same [engine](/reference/glossary/#engine). **Test** corresponds to `serve` and **Build** to `build`. These commands use the CLI from the repository. You can run them without installing the desktop app.

## Choose the folder

[Install Git and Bun and clone the repository](/developers/first-site/#install-the-engine). Keep your terminal in `webette`.

For a working example, extract [My site (ZIP)](/assets/downloads/my-site.zip) into `my-site` next to `webette`. You should have `../my-site/webette.config.ts`.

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

## Build the site

```sh
bun run packages/engine/src/cli.ts build ../my-site
```

A full build writes to `../my-site/_public` by default, excludes drafts and calls [onBuilt](/reference/write-a-plugin/#onbuilt) if a plugin defines it. Check [which files to upload](/cookbook/publish-a-folder/#check-the-live-site) before copying anything to a server.

## Export data

```sh
bun run packages/engine/src/cli.ts build ../my-site --export-model-only
```

`--export-model-only` replaces [the data in _model](/reference/model-and-history/#find-entries-and-indexes) and leaves existing HTML pages in place. Replace that option with `--skip-content` to export the folder structure without reading block contents.

Run a full build to refresh the site.

## Help and diagnostics

```sh
bun run packages/engine/src/cli.ts help
bun run packages/engine/src/cli.ts --version
```

`-h` and `--help` also show help. Add `-v` or `--verbose` to a failing command for [detailed logs](/reference/logging/#terminal).

## Local API

`api --port 0` starts the local control service. It can start builds and change files. The preceding commands work on their own. To write a client, see the [local API protocol](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md).
