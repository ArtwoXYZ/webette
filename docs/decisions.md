# Decisions

Decisions that still shape webette, with their reasons. Add an entry when a
choice would otherwise be re-debated; remove one when it stops being true.

## Product

- **Starters live outside the tool.** They are distributed as folders or zips
  through the website and repositories, not bundled in the engine. Reason: keep
  the core lean and let starters evolve on their own.
- **The hub serves [starter ZIPs](starters.md) from its own assets.** A ZIP
  includes the label and an ordinary site folder. The console can read it
  locally and the same files work after a manual extraction. The desktop
  app uses fflate because the packaged Bun version cannot read ZIPs with
  its built-in archive API. The engine has no ZIP dependency.
- **A cartridge declares its own theme.** Read the JSON object after
  `export default` in `webette.config.ts` as data. Both packaging and
  insertion check the files named by the author. A sample filename or
  image size is never a format requirement. This lets the console inspect
  a site before running its code.
- **Trust a complete cartridge once per insertion.** A template can depend
  on every plugin in the folder. Showing the list and accepting or ejecting
  the whole cartridge keeps the author's site intact. The console checks
  the archive again before creating a folder. People adding a plugin to
  an existing site can still download it separately.
- **One public model per render.** A search box, feed and gallery need
  the same listed entries. Choose the fields to share explicitly, take
  text only from the parts of rendered pages the theme selects, then
  share the result across plugins. Writing `webette.json` is a separate
  site setting. A plugin that runs locally needs no public download.
- **A scene is a folder inside the home page.** The visual novel plugin
  reads ordered text blocks in `index` and embeds the story in one page.
  Readers can go back within the story without changing the address or
  reloading the music. The scene map belongs to Test. Routing in the
  engine stays the same for every site.
- **`ignore.webt` takes explicit filenames only**, no glob patterns. Reason:
  keep the behavior obvious for people who are not developers.
- **Standard.site (ATproto lexicon) support is a plugin**, not core. Reason:
  keep the core minimal and isolate an evolving interop concern.
- **One global social image** (`site.social.image`), no per-item override for
  now. The description falls back in a fixed order: the item's
  `description.webt`, then an optional excerpt of its first text block, then
  `site.social.defaultDescription`, then `site.description`. Reason: good
  metadata with almost no configuration.
- **User-facing documentation describes how webette works today.** No wording
  about older internal models or migrations. Reason: nothing has been released
  publicly, so history is noise for readers.
- **No backward compatibility before the beta.** Internal APIs can be removed
  without shims.

## Content model

- **The content tree is recursive.** The root is a special case; an entry is a
  folder that contains blocks; a collection is a folder that contains
  subfolders and no blocks; folders inside an entry are folder blocks. Empty
  folders outside entries are ignored with an informational warning, and
  non-core files at the root are ignored. Reason: match the filesystem-first
  promise with a single coherent model, including nested collections and root
  entries.
- **`site.structure` is the source of truth** for scanning and classification.
  `site.collections` and `site.rootEntries` are derived views for templates and
  exports, never a second computation path.

## Engine internals

- **A public address belongs to its branch.** The model and the template
  configuration keep a unique slug for each collection. The router uses
  sibling names for the URL, with literal numbered names reserved before
  it picks suffixes. History follows the route so two albums named Photos
  cannot inherit each other's dates when one moves. A build stops before
  overwriting a page in the staging folder.
- **Asset writes go through a single-flight cache** (`utils/single-flight.ts`),
  cleared on every `resolveBlocks` pass. Reason: block resolution is parallel
  and cross-entry references re-resolve their target, which caused concurrent
  writes of the same file and randomly empty images.
- **A running preview can reuse image conversions and formatted HTML.**
  Each save still scans the folder, runs the plugins and writes a fresh
  result. Reuse an image only for identical source bytes and settings,
  and formatted HTML only for identical input. A preview keeps up to
  24 MiB of converted images and 8 MiB of HTML in memory. Up to 32 MiB
  of original images can be held during a single build. Beyond that,
  the converter reads the file directly. Stopping the preview clears the
  cache. Build reads the originals. Publish reads the last build.
- **`favicon.ico` is built by hand**: a 32×32 PNG wrapped in an ICO container.
  Reason: sharp cannot write the ico format.
- **TypeScript 7 (native).** Each `tsconfig.json` must declare
  `"types": ["bun"]`, and editors must use their bundled TypeScript rather than
  the workspace one (see `.zed/settings.json`). Reason: TypeScript 7 no longer
  ships `lib.*.d.ts` in `node_modules/typescript/lib`.
- **Dependencies are updated one at a time**, one commit per update, validated
  by diffing the tutorial's `_public/` before and after.

## Desktop app

- **Git brings an ordinary folder to the console.** Use the desktop's
  Git client for HTTPS and SSH. A single checkout can supply several
  site folders. Keep each one in Recent folders and use Git's own
  branch tracking to check for changes on request. Only advance a clean
  checkout to the exact commit the person reviewed. Choosing when to
  commit and push stays with the author. Publishing remains a separate
  action. This keeps the engine and the browser preview independent of Git.
- **The console saves overrides in `webette.settings.json`** at the root of
  the site. This keeps imports, comments and computed values in
  `webette.config.ts` intact. Only fields the user changes are stored.
  They take precedence over the site and tool defaults. Explicit command
  options take precedence over them. A single local copy lets the user undo.
- **The engine API runs inside the app's main process**
  (`startApiServer({ port: 0 })`), not as a spawned `webette api`. Reason: no
  child process to supervise, no orphan, and no port clash with a CLI-launched
  API on 4177.
- **The UI is served over local HTTP**, not through Electrobun's `views://`
  scheme. Reason: on Windows that scheme serves SVG and fonts as `text/html`,
  which breaks the whole design.
- **The webview talks to the engine through the RPC bridge**, which proxies
  HTTP calls to the local API. Reason: the webview origin cannot fetch
  `127.0.0.1` directly.

- **sharp's native binaries are copied next to the app bundle**
  (`Resources/app/node_modules/@img`), by `electrobun.config.ts`. Reason: the
  bundled sharp requires them by name at runtime, and isolated installs keep
  them out of reach of `packages/app`; next to the bundle they are found in dev
  and in a packaged app alike.
- **Local servers are private by default.** `serve`, the control API and the
  app UI server bind to `127.0.0.1`; sharing a preview is an explicit
  `--share`, and the control API refuses requests coming from web pages.
  Reason: webette runs on personal machines, often on shared networks, and the
  API can build any folder. Details in `docs/privacy.md`.
- **The app ships as Electrobun's own installers** (a disk image on macOS, a
  setup program on Windows, a self-extracting installer on Linux), not as
  hand-made portable archives. Reason: they exist, they add the shortcuts
  people expect, and webette has no packaging code to maintain.
- **The desktop builds come from a GitHub mirror, not from Tangled.**
  Electrobun builds for the system it runs on, and Tangled pipelines run on
  Linux only; a Tangled release artifact is also capped at 50 MiB, which the
  app already nearly fills. The project stays on Tangled (code, issues, pull
  requests and checks). The mirror follows `main`, runs desktop builds
  on version tags or manual requests and holds the downloads.
- **The builds are not signed.** Reason: signing needs paid certificates on
  macOS and Windows, and tooling Electrobun only has for macOS. macOS and
  Windows therefore warn before the first launch of each downloaded version.
  The macOS app still gets an ad-hoc signature (`packages/app/scripts/post-wrap.ts`):
  without one, macOS calls the download "damaged" and offers no way to open it.
- **The console has no system title bar on Windows and macOS**: a power
  button closes it and its edges resize it, so it reads as an object rather
  than a window. Linux keeps its window manager's frame, which the console
  cannot replace reliably across desktops.
- **Menus open over the console.** Paths, forms and the activity log need
  room. The LCD keeps showing the next action, progress and Bebette.
  The menu takes keyboard focus and the controls behind it stay inactive.
  The preview keeps running while you read its log.
- **The background music is rendered once and played on repeat** by the
  audio engine. Reason: a timer feeding notes ahead stuttered on macOS, which
  slows timers down in background windows.
- **Electrobun 2 runs the app on Bun**, with Bun also managing the
  workspace lockfile through `hutch.config.ts`. The engine uses Bun APIs.
  Keep the application name, identifier and channel stable across upgrades.
  See the [migration guide](https://docs.electrobun.dev/electrobun/guides/migrating-to-v2/).
- **Each language has its own editable tutorial folder.** The active console
  language chooses the example when the person opens Tutorial. Keep `tutorial`
  for English and assemble `tutorial-fr`
  from the bundled French lessons, the original artwork, licences and common
  templates. Both copies live under `Playground` in user data. The first
  exercises changed filenames, so folders from the earlier tutorial stay
  at the top level and have their own Previous tutorial menu item. Never
  copy from another editable example or overwrite changes on install,
  language switch or restart. A new Nightly uses the same editable copies.
- **Opening Tutorial can refresh the original 2026.12.30.1 stylesheet once.**
  Existing Playgrounds would otherwise keep the old start key. Check the
  entire file against the original, allowing for Windows line endings.
  Leave a backup beside the site, e.g. `Playground/tutorial-fr.2026.12.30.1.css`.
  Skip missing, linked or edited files. Keep the backup after restoring a
  copy by hand so the console leaves it alone on the next open.
- **Each build is started before it is published**: the app has a self-check
  mode (`WEBETTE_APP_SELF_CHECK`) that loads the window, builds the tutorial,
  writes the result to a file and quits. Reason: a package can build fine and
  still fail to start (a missing native binary, a path that only exists in
  the repository).
- **Nightly updates on request.** Nightly has a distinct application name
  and identifier so shortcuts, settings and editable tutorials stay apart.
  Both editions use Electrobun’s default channel inside their own install.
  The Nightly updater reads a fixed GitHub prerelease URL. It never consults
  the latest stable release. The person chooses when to check, download and
  restart. Regular releases still contain just the installers.

- **Test, Build and Publish have separate jobs.** A temporary preview can
  include drafts and reload scripts without changing the last build. Build
  keeps its working model and file hashes in the journal so the complete
  output folder is suitable for visitors. A failed render leaves the
  previous pages and dates available.
- **Publish uses the reviewed build.** The desktop checks and holds the
  files before talking to the server. Rebuilding for an upload could run
  plugins again or include an edit the author never checked. The installed
  OpenSSH client sends the reviewed files after a separate confirmation.
  Credentials and target names stay out of site folders and starter ZIPs.
  See [hosting](hosting.md).

## Websites

- **Publish each site from an approved commit on `main`.** Website edits
  can reach visitors independently of an engine or app release. Both
  repositories open on `main`. Pull requests target `dev`. Branch checks
  build the sites, and the maintainer chooses when to upload each one.
  Tags, installers and release notes belong to the software. See
  [Publishing the project websites](websites.md).

- **Keep an existing web server.** The [Caddy example](../websites/webette.caddy)
  adds three independent static hosts to one server. It reads a directory
  of prepared versions, mounted read-only. Pointing `current` at another
  complete version changes the files that visitors see without changing
  the web server or restarting the other sites. DNS, certificates and
  server credentials stay outside the repository.

- **Each project website has its own static archive.** `bun run package:sites`
  builds the home page, hub and manual in disposable folders. Only the
  documents and assets for visitors go in the ZIPs. A host should never
  need to block access to a local model that was uploaded by mistake.
  Pull requests check these same files without publishing them. A public
  deployment needs an approved revision on `main` and a server destination.

## Workflow

- **No AI attribution in the history**: no `Co-Authored-By` trailer or similar
  mention in commits, pull requests or issues.
- **The tutorial site is the reference build** (`packages/app/tutorial`). Its
  `_public/` output is the non-regression target for engine changes.
- **The tutorial output is compared with a recorded reference**
  (`scripts/tutorial-reference.txt`, checked in CI by `bun run check:tutorial`).
  One line per file with a hash of its content; images are listed without a
  hash. Reason: a rendering change must show up in the pull request, and image
  encoders do not give the same bytes on every platform.
