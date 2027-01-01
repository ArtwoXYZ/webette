# Build pipeline and plugin hooks

The entry point is [build/index.ts](../packages/engine/src/core/build/index.ts). The desktop app, local API and CLI run the same engine. The author-facing reference lives in the manual. Follow [the reading time plugin lesson](../websites/documentation/05%20Developers/03%20Plugin/01%20Guide.md) or look up [Plugins and hooks](../websites/documentation/03%20Reference/10%20Write%20a%20plugin/01%20Guide.md), [Template context](../websites/documentation/03%20Reference/06%20Template%20context/01%20Guide.md) and [Template helpers](../websites/documentation/03%20Reference/07%20Template%20helpers/01%20Guide.md).

## 1. Read configuration

`initializeBuild` combines the tool environment, site module, settings saved in the desktop app and per-run options. It resolves output paths and template choices before rendering. Keep the output and log folders separate from source content. See [Tool configuration](../websites/documentation/03%20Reference/05%20Tool%20configuration/01%20Guide.md) and [Site settings](../websites/documentation/03%20Reference/03%20Site%20settings/01%20Guide.md).

## 2. Prepare a working directory

`withBuildOutput` prepares a fresh working directory next to the destination. The engine reads the previous model before writing the new one. The local output remains available during rendering. A full build uses `.webette/build/model/` for history. A model-only or structure-only run writes to `.webette/export/` and leaves the full build intact. All journal paths follow `logging.dirName`.

## 3. Scan

`loadAndInitPlugins` loads trusted plugins and runs `onInit`. `scanAndValidate` builds the content tree, derives collections, root entries and routes, and removes drafts when excluded. `onScan` can inspect the resulting site. The engine collects the special index folders for the home page and each collection.

The [glossary](glossary.md) defines entries, collections and blocks. Keep scanner decisions in the tree. Derive other views of the model from it.

## 4. Resolve and transform

`resolveAndTransform` copies theme assets for a full render, resolves collection media, reads blocks and calls `onResolved`. Plugins can transform blocks and entries, including root pages and index content. A hook can mutate an object or return its replacement. Check whether a parent collection exists before relying on its fields.

Plugins can call `await ctx.loadSharp()` to reuse the image library bundled with webette. The result is the Sharp constructor or `null` when unavailable. [Mica's image-color plugin](../starters/portfolio/_plugins/image-color/README.md) leaves the colour unset in that case, so the template can use its own background.

The [Markdown pass](architecture-markdown.md) resolves internal links and images with the complete site available. History compares fingerprints and restores dates before sorting. See [Model and history](../websites/documentation/03%20Reference/11%20Model%20and%20history/01%20Guide.md) for the export.

## 5. Render

`renderAndFinalize` writes the model. A model-only request ends here. A full render prepares icons and a fresh Handlebars environment. Plugins extend this instance through `extendTemplates`. An entry layout receives its collection when it has one. IDs can repeat in other collections, so use the page route when identifying a current page.

webette renders entries, automatic indexes, error pages and enabled tag pages. `onGeneratePages` can use `renderPage` or `writeOutput`. Read the rendered pages in `ctx.outputDir` and the private JSON in `ctx.exportDir`. Those paths belong to this render. Only write information intended for visitors to the output. Use `addExpectedOutput` or `addExpectedDir` to check files written directly by a plugin. Each render starts empty. The sitemap and optional server files follow. Directory guards are generated for protected asset folders.

### Use the public model in a plugin

`onGeneratePages` and `onBuilt` share the same frozen `ctx.publicModel`.
It contains listed entries that have a rendered page. Plugin pages and
tag pages stay outside that list. A plugin can read it even when the site
does not publish `webette.json`. Set `site.publicModel` to `true` if the
browser also needs the file. Model-only exports skip this step.

Use `ctx.publicModel.rootEntries` for entries outside a collection and
`collection.entries` for each collection in `ctx.publicModel.collections`.
An entry has `name`, `slug`, `route`, `tags`, media `blocks` and optional
`description`, `createdAt`, `updatedAt` and `passages`. A folder of media
has `subBlocks`. A theme can select text with `data-webette-text` and
exclude a descendant with `data-webette-ignore`. The renderer takes the
plain text and section headings from that HTML before formatting.
If the site contains drafts or unlisted entries, a marked layout can
include their names in a list of neighbours. In that case the renderer
evaluates the layout for search with filtered lists. It reuses the
resolved blocks, writes no extra page and keeps drafts visible in Test.

See the [public model](../packages/engine/src/core/export/public-model.ts)
and [privacy guide](privacy.md#what-goes-into-webettejson).

## 6. Finish locally

The overwrite policy determines how to install the completed output. `replace-all` switches directories. `replace-files` updates files in place and prunes missing files. `none` refuses an existing output directory. The engine filters private files and writes the relative output path and SHA-256 hashes to `.webette/build/files.json`. If installation fails, it undoes the moves. On an older site the first successful build moves the original `_model/` intact to `.webette/previous-model/`.

A successful full build calls `onBuilt` with the final `outputDir` and `exportDir` after installing the local files. The final hook can store plugin state or contact an external service if a plugin has been configured to do so. Preview and model-only builds skip this hook. If it fails, the local result remains on disk and the command reports the error. See [privacy](privacy.md).

## 7. Preview

`serve` watches the site folder and serializes rebuilds. It keeps serving the last successful output while a change is being rendered. Each preview has a new session ID and its own `.webette/preview-…/` folder with `site/` and `model/` inside. Only the first render reads the last build’s history. Stop drains the current render and removes the session. The server marks the page with that ID and its version as it sends it. The generated files and the HTML cache stay independent of the session.

A visible tab keeps one request open until the next successful build or the `liveReloadIntervalMs` timeout. A hidden tab cancels its request and checks the original version when it becomes visible. Stopping the preview ends the check. Starting another site on the same port cannot make an earlier tab reload into it.

See [Command line](../websites/documentation/03%20Reference/01%20Command%20line/01%20Guide.md) and the [local control API](local-api.md).
