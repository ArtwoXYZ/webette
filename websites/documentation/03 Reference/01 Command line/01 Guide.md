# Command line

Open a terminal in the webette repository. If you already have the source and its dependencies, skip to **Preview a site**. Otherwise install [Bun](https://bun.sh/) and Git, then run these three commands.

```sh
git clone --branch dev https://tangled.org/artwo.xyz/webette
cd webette
bun install --frozen-lockfile
```

## Preview a site

```sh
bun run packages/engine/src/cli.ts serve starters/blog --port 0
```

Open the address in the terminal. Save a change in a post and watch the page reload. Press **Ctrl+C** in the terminal to stop the server. You can also try `bun run serve:tutorial` from the repository root.

- `--port 0` lets your computer choose a free port. Use a number up to 65535 to request a particular one.
- `--include-drafts` shows drafts in the preview. `--no-include-drafts` hides them. Pick one.
- `--share` lets other devices on your network reach the preview. Use it on a trusted network and combine it with `--no-include-drafts` to keep drafts out. Unlisted pages remain reachable by address.

## Build the files

```sh
bun run packages/engine/src/cli.ts build starters/blog
```

Replace `starters/blog` with your site folder. Put quotes around paths with spaces. Omitting the path uses the current directory. A full build excludes drafts and writes to `_public` by default. See [Publish a folder](/cookbook/publish-a-folder/) before uploading anything.

Two inspection options work with `build`. Both leave existing pages in place, so always run a full build before publishing.

- `--export-model-only` updates the files in `_public/_model` without writing pages.
- `--skip-content` exports the structure alone. Use it to check how webette interpreted the folders.

## Check a problem

Add `-v` or `--verbose` to see debug messages. Use `help` for the installed options and `--version` for the exact version.

The `api` command starts a separate local control service. It can change files and start builds. You do not need it to publish or preview a site. See [the local API guide](https://tangled.org/artwo.xyz/webette/blob/dev/docs/local-api.md) before writing a client.
