# Plugin API

## Hook order

| Signature | When it runs |
| --- | --- |
| [`onInit(ctx)`](#oninit) | After configuration |
| [`onScan(site, ctx)`](#onscan) | After the folder scan |
| [`onResolved(site, ctx)`](#onresolved) | After reading blocks and media |
| [`transformBlock(block, ctx)`](#transformblock) | For each block, parent before children |
| [`transformEntry(entry, ctx)`](#transformentry) | For each entry and index, after its blocks |
| [`extendTemplates(hb, ctx)`](#extendtemplates) | Before compiling templates |
| [`onGeneratePages(site, ctx)`](#ongeneratepages) | After pages and tags, before the sitemap |
| [`onBuilt(site, ctx)`](#onbuilt) | Once the built files are in place |

Every [hook](/reference/glossary/#hook) is optional and can be asynchronous. Plugins run in order on a given object. Different blocks may be processed in parallel.

`onScan`, `onResolved`, `transformBlock` and `transformEntry` can mutate their first argument or return a complete replacement object.

## Load a plugin

The module’s default export is an object containing `pluginId` and the hooks. In [`webette.config.ts`](/reference/site-configuration/#plugins), `plugins` sets the load order.

| `plugins` | Order | `pluginId` default |
| --- | --- | --- |
| `["_plugins/credits/credits.js"]` | List order | Filename without extension |
| `{ "dir": "_plugins" }` | Subfolders in alphabetical order | Folder name |

In each subfolder, webette looks for a `.js` or `.mjs` module matching the folder name, then `index`, then the first module by name. Duplicate IDs stop the build.

Place `README.md` next to the module. Start it with the [four header lines](#generate-a-page-with-a-plugin). Keep the labels in bold (`**Name**:`) with no blank lines between them.

If a field is missing, webette logs a warning and skips the plugin. The module may already have loaded, so review its code before installation.

## onInit

`ctx.addReservedRoute("credits")` reserves the first segment of `/credits/`. On a conflict, webette adjusts the content address and logs a warning. Routes can also be reserved in `onScan` and `onResolved`.

## onScan

`site` contains folders after draft filtering, before index extraction and file reading. Raw names and paths are available. Routes may still change.

## onResolved

Blocks and media are resolved. Check `ctx.readContent` before reading `block.content`. Markdown links, automatic dates and sorting are still pending.

## transformBlock

| Field | Value |
| --- | --- |
| `ctx.entry`, `ctx.collection` | Block’s entry or index and collection |
| `block.content.ast` | [Markdown tree to edit before rendering](/reference/model-and-history/#blocks) |
| `block.subBlocks` | Child blocks processed after this one |

## transformEntry

`entry.isIndex` identifies indexes. Outside a collection, `ctx.collection.id` is `"__root__"`.

After this hook, webette finishes Markdown, updates history, sorts and exports data. A [model-only export](/reference/command-line/#export-data) ends here.

## extendTemplates

| Call | Effect |
| --- | --- |
| `hb.registerHelper(name, fn)` | Registers a Handlebars function |
| `hb.registerPartial(name, source)` | Registers a partial |
| `await ctx.readState()` | Reads the plugin’s last local state |

Each build gets a fresh Handlebars instance.

## onGeneratePages

| Access | Data |
| --- | --- |
| `ctx.publicModel` | [Public model](/reference/model-and-history/#the-public-model) shared read-only, excluding drafts and unlisted content even when `webette.json` is off |
| `site` | Full model, including Markdown source and plugin fields |
| `ctx.outputDir`, `ctx.exportDir` | Temporary page and local model folders |

- `await ctx.renderPage({ route, layoutName, context })` creates `index.html` at the requested route. `layoutName` names the partial. Optional `context` adds data without overriding `layoutName`.
- `await ctx.writeOutput(path, content)` writes a string or `Uint8Array` at a relative path. Both functions reject occupied destinations.

### Generate a page with a plugin

**`_plugins/credits/README.md`**

```md
**Name**: Credits
**Version**: 1.0.0
**Author**: webette
**License**: Apache-2.0
```

**`_plugins/credits/credits.js`**

```js
export default {
  pluginId: "credits",
  onInit(ctx) {
    ctx.addReservedRoute("credits")
  },
  extendTemplates(hb) {
    hb.registerPartial("credits", "<h1>{{heading}}</h1><p>{{site.title}}</p>")
  },
  async onGeneratePages(site, ctx) {
    const route = "/credits/"
    const name = ctx.thisPluginConfig?.title ?? "Credits"
    await ctx.renderPage({
      route,
      layoutName: "credits",
      context: { entry: { name, route }, heading: name },
    })
    await ctx.writeOutput("credits.txt", site.site.title)
  },
}
```

**`webette.config.ts`** · [Plugin settings](/plugins/plugin-settings/)

```ts
"plugins": ["_plugins/credits/credits.js"],
"pluginConfig": { "credits": { "title": "Site credits" } },
```

Generated files — `credits/index.html` and `credits.txt`. `renderPage` writes a file without adding an entry to the model, automatic menu or sitemap.

## onBuilt

Runs after a successful build. **Test**, **Publish** and model-only exports skip this hook. Errors are reported and generated files stay in place.

| Field | Value |
| --- | --- |
| `ctx.rootDir`, `ctx.logger`, `ctx.pluginId`, `ctx.thisPluginConfig` | Site folder, log, plugin ID and options |
| `ctx.outputDir`, `ctx.exportDir` | Final page and local model folders |
| `ctx.publicModel` | Same object as in `onGeneratePages` |
| `ctx.sitemap` | List of `{ loc, source, lastmod? }` |
| `await ctx.readState()` | JSON state or `undefined` on first use |
| `await ctx.saveState(value)` | Replaces the contents of `.webette/plugins/<pluginId>.json` |

## Context for other hooks

| Field | Use |
| --- | --- |
| `ctx.rootDir`, `ctx.outputDir`, `ctx.exportDir` | Site folder, working folder for pages and folder for the local model |
| `ctx.env`, `ctx.logger` | Tool settings and [log](/reference/logging/#from-a-plugin) |
| `ctx.webetteConfig`, `ctx.siteConfig` | Full configuration and its `site` section |
| `ctx.pluginId` | Current plugin ID |
| `ctx.pluginConfig` | Settings for all plugins, keyed by ID |
| `ctx.thisPluginConfig` | [Current plugin settings](/plugins/plugin-settings/#read-options-inside-a-hook), or `undefined` |
| `ctx.preview`, `ctx.modelOnly`, `ctx.readContent` | Live preview, model-only export and whether the engine reads files |
| `ctx.tags` | Functions for [filtering entries by tag](#filter-entries-with-ctx-tags) |
| `ctx.loadSharp()` | Promise for the image library or `null` if unavailable |
| `ctx.addExpectedOutput(path)`, `ctx.addExpectedDir(folder)` | Check that a file or directory written directly by the plugin exists in this build |

Use `ctx.writeOutput` in `onGeneratePages` for public files. Writing pages is disabled when `ctx.modelOnly` is `true`.

### Filter entries with ctx.tags

`onGeneratePages(site, ctx)`

```js
const { collections, rootEntries } = ctx.publicModel
const entries = ctx.tags.collect(collections, rootEntries)
const tags = ctx.tags.normalizeTags("seedlings, kitchen, seedlings")
const matches = ctx.tags.filter(entries, { tags, mode: "and" })
const labels = ctx.tags.collectAllTags(matches)
```

| `ctx.tags` | Result |
| --- | --- |
| `collect(collections, rootEntries)` | Collection entries and root entries |
| `normalizeTags(tags)` | Array or comma-separated text trimmed and deduplicated |
| `filter(entries, { tags, mode })` | `"and"` requires all tags, `"or"` matches any tag (default). Empty tags match all entries |
| `collectAllTags(entries)` | Sorted unique tags |

## Distribute a plugin

Keep the module, `README.md` and license in a folder named after the plugin ID. Zip that folder. For a site with plugins use a [format 2 cartridge](/reference/cartridge-format/#choose-a-format).

[Full TypeScript signatures](https://tangled.org/artwo.xyz/webette/blob/main/packages/engine/src/plugins/types.ts)
