# Codemap

Where things live in the repository, and the pitfalls worth knowing before
changing them. Keep this file in sync when the structure moves.

## How to run
- Install: `bun install` (from monorepo root)
- Dev server: `bun run packages/engine/src/cli.ts serve <site-folder> [--share]` (from root), or `bun run serve <site-folder>` (from `packages/engine/`); local only unless `--share`
- Build: `bun run packages/engine/src/cli.ts build <site-folder>` (from root), or `bun run build <site-folder>` (from `packages/engine/`)
- Local control API: `bun run packages/engine/src/cli.ts api [--port <n>]` (127.0.0.1, default port 4177; GET /status, POST /build, POST /serve, POST /stop, GET /logs?since=<byte-offset>, GET /logs/stream; see `docs/local-api.md`)
- Typecheck: `bun run typecheck` (from root, all packages)
- Test: `bun test` (from root)
- Reference build: `bun run build:tutorial` (builds `packages/app/tutorial`)
- Reference check: `bun run check:tutorial` (rebuilds the tutorial and compares `_public/` with `scripts/tutorial-reference.txt`; `--accept` records an intended change)
- Desktop app: `bun run dev:app` (native window), `bun run preview:app` (UI in a browser)
- Home site: `bun run packages/engine/src/cli.ts serve websites/webette.org` (copy in `index/`, look in `_templates/`)
- Update catalogue archives and labels with `bun run package:hub`. Check the [three project websites](websites.md) with `bun run check:sites`. Run `bun run package:manual` after editing the course files. `bun test scripts/documentation.test.ts` runs the examples copied from the manual.
- Convenience scripts (root): `bun run serve:tutorial`, `bun run release:notes`
- Desktop app build: `bun run package:app` (installer for the current system, in `packages/app/artifacts/`), `bun run check:app` (installs it, starts it, builds its tutorial); the three systems are built on the GitHub mirror (see `docs/versioning.md`)

## Entry points
- Backend: `packages/engine/src/cli.ts` (dispatches `build` / `serve` / `api`); public programmatic entrypoint: `packages/engine/src/index.ts`
- The console lives in `packages/app/src/web/`. `popup.ts` and `menus.css` control the menus over the shell. `check.ts` exercises the installed app. See the manual in `websites/documentation/`, the home page in `websites/webette.org/` and the hub in `websites/hub.webette.org/`.

## High-level architecture
- Filesystem-first pipeline: scan folders → resolve blocks → postprocess markdown → apply history/timestamps → export model → render templates → install the finished output → run post-build hooks.
- `build` orchestrates the pipeline (`packages/engine/src/core/build/index.ts`) and `serve` wraps it with Bun's HTTP server + filesystem watch (`packages/engine/src/core/serve.ts`); `serve()` returns a `ServeHandle { port, stop() }`.
- `api` (`packages/engine/src/core/api.ts`) exposes a local HTTP control API (single active site, stable error codes) so external UIs can drive build/serve without embedding engine logic.
- Handlebars templates are resolved site-first with tool fallbacks; helpers live in `packages/engine/src/core/templates/helpers.ts`.

## Monorepo structure
```
webette/
├── packages/
│   ├── engine/          (npm "webette" — the SSG)
│   │   ├── src/
│   │   ├── locales/
│   │   └── webette.tool.ts
│   └── app/             (desktop app, Electrobun, UI alpha in progress)
│       ├── src/bun/     (main process: in-process API, UI HTTP server, RPC)
│       ├── src/web/     (webview: console design + UI logic)
│       ├── tutorial/    (English reference site and shared media)
│       └── tutorial-fr/ (French content and translated templates)
├── plugins/             (optional downloads and integration tests)
├── starters/            (independent sites, each with a cartridge label)
├── websites/
│   ├── hub.webette.org/ (starter and plugin catalogue)
│   ├── webette.org/     (home site, built by engine)
│   └── documentation/   (manual at doc.webette.org)
├── scripts/             (repository tooling: release notes, tutorial reference check, desktop app packaging)
├── .tangled/workflows/  (CI and release pipelines)
├── .github/workflows/   (desktop app builds, on the GitHub mirror)
├── docs/                (engineering notes and index of manual pages)
└── package.json         (workspaces: ["packages/*"])
```

## Module / component map
- CLI + config: `packages/engine/src/cli.ts`, `packages/engine/src/config/env.ts`, `packages/engine/src/config/site.ts`, `packages/engine/webette.tool.ts`
- Local API: `packages/engine/src/core/api.ts` (webette api server); public entrypoint: `packages/engine/src/index.ts`
- Desktop app: `packages/app/src/bun/` (main process: in-process API, UI HTTP server, RPC bridge), `packages/app/src/web/` (console design, UI state machine, API client, 8-bit sounds)
- Desktop Git: `packages/app/src/bun/git.ts` (local client, site discovery, review and confirmation), `packages/app/src/web/git.ts` (Folder menu), `packages/app/src/shared/git.ts` (shared message types)
- Scan + routes: `packages/engine/src/core/scan/**`, `packages/engine/src/core/routes.ts`, `packages/engine/src/core/targets.ts`
- Resolve + block types: `packages/engine/src/core/resolve/**`, `packages/engine/src/core/block-types/**`
- Build + render: `packages/engine/src/core/build/**`, `packages/engine/src/core/templates/engine.ts`, `packages/engine/src/core/templates/**`
- Export + sitemap: `packages/engine/src/core/export/**`, `packages/engine/src/core/sitemap.ts`
- Plugins: `packages/engine/src/plugins/**`
- Logging + i18n: `packages/engine/src/logging/**`, `packages/engine/locales/**`
- Utilities + types: `packages/engine/src/utils/**`, `packages/engine/src/types/**`

## Data model
- DB: none (filesystem + JSON export)
- Key entities: `Site`, `Collection`, `Entry`, `Block`, `ImageVariant` (`packages/engine/src/core/model.ts`)
- Migrations: N/A

## Integrations
- The engine builds locally. The Standard.site and Wayback plugins can contact external services after an explicit opt-in. See [privacy](privacy.md).
- Optional deps: `sharp` (image variants), `music-metadata` (audio tags), `rehype-external-links` (external link attrs)
- Webhooks/queues: none

## Configuration
- `WEBETTE_TOOL_CONFIG` selects the tool config. For CLI messages,
  `WEBETTE_LANG` takes priority over `logging.locale` in that file,
  then `LC_ALL`, `LC_MESSAGES` and `LANG`. The site language is separate.
- Config files: `packages/engine/webette.tool.ts` (tool defaults), `webette.config.ts` in the site folder (site defaults), `webette.settings.json` (console overrides), `_templates/**` in site folder
- Tool config resolution order: `WEBETTE_TOOL_CONFIG` env → optional tool root → `<cwd>/webette.tool.ts` → `packages/engine/webette.tool.ts`

## Logging / Observability
- Logs: `.webette/logs.jsonl` via `packages/engine/src/logging/logger.ts`; read back by the local API (polling and live stream)
- Metrics/Tracing: none

## Security / Auth
- Authn/authz: none (static generator)
- Local exposure: `serve`, the control API and the app UI server bind to `127.0.0.1`; `serve --share` is the only way out. The control API refuses browser requests (`isLocalCaller` in `core/api.ts`). Full picture in `docs/privacy.md`.
- Visibility controls: `draft.webt` / `unlisted.webt` affect build output, not access control

## Known pitfalls
- `serve --port 0` picks a free port, otherwise the CLI or tool config selects it.
- Rendered HTML is reflowed: spaces outside `<pre>` are collapsed, so text art in templates belongs in a `<pre>`.
- Image variants require `sharp`; if missing, variants alias to default and re-encode is skipped.
- Audio metadata requires `music-metadata`; if missing, only base metadata is emitted.
- Build stages pages and private data next to the output. `replace-all` swaps folders. `replace-files` updates the existing folder and removes unexpected files. Both undo moves if installation fails.
- Test renders in `.webette/preview-…/`. Publish verifies the last build against `.webette/build/files.json` before reviewing a frozen snapshot. See `core/build/public.ts` and `packages/app/src/bun/publication.ts`.
- `webette.config.ts` / `webette.tool.ts` are loaded via Bun build; Node-only environments won't load them.
- `serve` includes drafts by default; `build` excludes drafts and unlisted affects indexes/sitemap.
- `bun --cwd` requires an absolute path; use `bun run packages/engine/src/cli.ts` from root instead.
- TypeScript 7 (native) no longer ships `lib.*.d.ts` in `node_modules/typescript/lib`: editors must use their bundled TypeScript (`.zed/settings.json` disables `autoUseWorkspaceTsdk`), and each `tsconfig.json` must declare `"types": ["bun"]`.
- `sharp` cannot write `.ico`: `generateIco` wraps a 32×32 PNG in an ICO container by hand (`core/build/utils/icons.ts`).
- Block resolution is fully parallel and `resolveReference` re-resolves the target block, so asset writes go through a single-flight cache (`utils/single-flight.ts`) cleared on every `resolveBlocks` pass.
- The engine reads dates from `.webette/build/model/` (see `core/export/write-model.ts`). An older output’s `_model/` is saved as `.webette/previous-model/` on the first successful build.
- `core/export/public-model.ts` selects fields for `ctx.publicModel` and the optional `webette.json`. `core/export/passages.ts` takes plain text from `data-webette-text` in rendered pages. Keep the public model independent from the files used for history.
- `bun run check:tutorial` clears the tutorial's `_public/` and build history before building, and needs `sharp`: the reference is recorded with image variants.
- `sharp`'s JavaScript is bundled into the app's main process but its native binaries are not: `packages/app/electrobun.config.ts` copies the installed `@img/sharp-*` packages to `Resources/app/node_modules/@img`. The app must therefore be built on the platform it targets.
- `electrobun.config.ts` must not call Bun's resolver (`Bun.resolveSync`): the Electrobun CLI then fails to resolve `webette` when bundling.
- Electrobun's build tools are ordinary Linux programs that expect the system loader in `/lib64`: `package:app` does not run in a Nixery image (Tangled pipelines) without linking it first.
- The desktop app runs with `packages/app` as working directory, so it does not read the repository's root `webette.tool.ts` (engine defaults apply: port 4174, no `.htaccess`).
- Electrobun 2 uses Bun for the main process. `bun run typecheck` prepares the pinned SDK at `packages/app/.hutch/devkit` before checking the app. The first run downloads it.
- `scripts/package-app.ts` copies the tracked tutorial sources into the installer. On first use, `packages/app/src/shared/tutorial.ts` creates `Playground/tutorial` or `Playground/tutorial-fr` in the app's user data. Reinstalling keeps local edits. **Folder → Previous tutorial** reopens the older folder at the top level, if one exists for the selected language.
- Development builds read English from `packages/app/tutorial` and assemble French in `packages/app/.cache/Playground/tutorial-fr`. To pick up changes to the French sources, move the latter folder aside and reopen **Tutorial**. `bun run check:tutorial` uses a disposable profile for French.
- Check the installer names in `scripts/app-artifacts.ts` on framework upgrades. They differ from the files used for automatic updates.
- Electrobun leaves the macOS wrapper app with a broken signature when it does not sign it; `packages/app/scripts/post-wrap.ts` signs it ad hoc, and `check:app` verifies the signature of the app taken from the disk image.
- On a virtual screen without GPU (Xvfb in CI), WebKitGTK keeps showing its first frame unless rendering is forced to software (`WEBKIT_DISABLE_DMABUF_RENDERER=1`, `LIBGL_ALWAYS_SOFTWARE=1`): a dark console in a CI screenshot is not an app bug.

## Fast answers
- "Where do I change the build pipeline?" -> `packages/engine/src/core/build/index.ts`
- "Where are templates resolved?" -> `packages/engine/src/core/templates/engine.ts`, `packages/engine/src/core/templates/resolve-file.ts`
- "Where are block types handled?" -> `packages/engine/src/core/resolve/registry.ts`, `packages/engine/src/core/block-types/**`
- "Where is site config parsed?" -> `packages/engine/src/config/site.ts`
- "Where is logging configured?" -> `packages/engine/src/logging/logger.ts`, `packages/engine/src/config/env.ts`
- "Where do plugins hook in?" -> `packages/engine/src/plugins/types.ts`, `packages/engine/src/plugins/runner.ts`
