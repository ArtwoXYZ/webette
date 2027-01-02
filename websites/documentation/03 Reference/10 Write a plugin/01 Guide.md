# Plugins and hooks

A [plugin](/reference/glossary/#plugin) can take part at several points in a build. Each function the engine calls at a particular point is a [hook](/reference/glossary/#hook). Use the [hook order table](#hook-order) to find a signature.

To write a first plugin, follow the [reading time lesson](/developers/plugin/). To use an existing plugin, see [Add a plugin](/features/plugins/).

## Load a plugin

In `webette.config.ts`, alongside `site`, choose **one** of these forms.

- `plugins: ["_plugins/credits/credits.js"]` loads modules in array order. Use this form when one plugin depends on another.
- `plugins: { dir: "_plugins" }` checks subfolders in alphabetical order. In each, the loader looks for a `.js` or `.mjs` file named after the folder, then `index`, then the first module by name.

Put a [README.md with all four fields](/developers/plugin/#describe-the-plugin) next to the module. If a README or field is missing, webette logs a warning and skips the plugin.

The module may already have been imported when the fields are checked. Review the code before enabling it.

Provide a JavaScript object as the default export. Give it a unique `pluginId`.

If omitted, the engine uses the file name without its extension for an explicit list or the folder name for directory discovery. Duplicate IDs stop the build.

## Hook order

All [hooks](/reference/glossary/#hook) are optional and can be asynchronous. For any one object, webette waits for each plugin before calling the next. Sibling blocks can run in parallel.

| When to act | Hook |
| --- | --- |
| Before reading folders | [onInit](#oninit) |
| On the tree and initial addresses | [onScan](#onscan) |
| After reading content | [onResolved](#onresolved) |
| On a block | [transformBlock](#transformblock) |
| On an entry or index and its blocks | [transformEntry](#transformentry) |
| Before template compilation | [extendTemplates](#extendtemplates) |
| To write public files | [onGeneratePages](#ongeneratepages) |
| After a successful local build | [onBuilt](#onbuilt) |

`onScan`, `onResolved`, `transformBlock` and `transformEntry` support two styles. Mutate the first argument in place and return nothing, or return the **complete** replacement object.

Errors identify the plugin and the hook. A failure before installation leaves the previous build in place.

## onInit

`onInit(ctx)` runs after configuration loads. Call `ctx.addReservedRoute("credits")` to reserve the first segment of `/credits/`.

In a conflict, webette adjusts the content address and logs a warning. Reservations are also possible in `onScan` and `onResolved`.

## onScan

`onScan(site, ctx)` receives the folders after draft filtering, before extracting indexes and reading files.

Work with paths and raw names. Addresses can still change if there’s a conflict.

## onResolved

`onResolved(site, ctx)` receives the site after resolving blocks and media. Markdown links, history and final sorting come later. Check `ctx.readContent` before accessing block content.

## transformBlock

`transformBlock(block, ctx)` receives the parent block first, then webette descends into its `subBlocks`.

`ctx.entry` identifies the entry or index that contains this block. `ctx.collection` identifies the collection it belongs to.

To change Markdown before the final render, work on `block.content.ast`, the [block’s syntax tree](/reference/model-and-history/#blocks). [Example with a heading](/reference/site-configuration/#change-headings-in-a-cartridge).

## transformEntry

`transformEntry(entry, ctx)` receives the entry with all its transformed blocks. For a top-level entry, `ctx.collection.id` is `"__root__"`.

At this point the engine still has to resolve Markdown links, compute automatic dates and sort entries. To use those results, read the model in [`onGeneratePages`](#ongeneratepages).

Custom `index` folders pass through this hook too. Identify them with `entry.isIndex`. [Add a field to an entry](/developers/plugin/#calculate-reading-time).

After these hooks, webette finalizes Markdown, computes history, sorts and exports the data. A [model-only build](/reference/command-line/#export-data) ends here.

## extendTemplates

`extendTemplates(hb, ctx)` receives the [Handlebars](/reference/glossary/#handlebars) instance for this build. Use `hb.registerHelper(name, fn)` or `hb.registerPartial(name, source)`.

The next build gets a fresh instance. `await ctx.readState()` reads the plugin’s latest local state.

## onGeneratePages

`onGeneratePages(site, ctx)` runs after ordinary pages and tag pages, before the sitemap. Routes have already been assigned.

Use [`ctx.publicModel`](/reference/model-and-history/#the-public-model) for entries visitors can find in listings. webette prepares this model once and shares it read-only with plugins. `ctx.publicModel.collections` holds the collections and `ctx.publicModel.rootEntries` the entries outside collections. It already leaves out drafts and unlisted entries.

The first argument, `site`, gives you the full model. Use it when your plugin needs the original Markdown or a field another plugin added. Choose which data to publish before writing a file.

During this hook, `ctx.outputDir` holds the pages being built and `ctx.exportDir` their local data model. Both folders are temporary.

- `await ctx.renderPage({ route, layoutName, context })` puts `index.html` at the chosen address. `layoutName` is the [partial](/reference/glossary/#partial) name, such as `entry` for `layout/entry.hbs`. Optional `context` fields extend the [base context](/reference/template-context/#shared-context). `layoutName` takes precedence.
- `await ctx.writeOutput("credits.txt", text)` writes text or bytes at a relative path. Both functions refuse an occupied destination.

### Generating static pages

This plugin adds a `/credits/` page and a `credits.txt` file to an existing site. It reserves the route in `onInit`, provides the page [partial](/reference/glossary/#partial) in `extendTemplates`, then writes both files in `onGeneratePages`.

Create `_plugins/credits/README.md` with the [four plugin fields](/developers/plugin/#describe-the-plugin). Use `Credits` for its name.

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

Add the following properties to the object exported by `webette.config.ts`. The second property supplies `ctx.thisPluginConfig.title`.

```ts
"plugins": ["_plugins/credits/credits.js"],
"pluginConfig": { "credits": { "title": "Site credits" } },
```

Start **Test** and open `/credits/` in the preview. You should see **Site credits** followed by the site title. Press **Stop**, then **Build**. The file `_public/credits.txt` contains just the site title (`site.title`).

Link to `/credits/` from your wrapper. `renderPage` writes HTML without creating an entry in the model. The page stays out of the automatic menu and `sitemap.xml`. It has no `lastmod` in `ctx.sitemap` either.

To [add a title search](/cookbook/search-articles/), your theme can read `webette.json` directly. An RSS plugin can read `ctx.publicModel` even when file sharing is off.

## onBuilt

webette calls `onBuilt(site, ctx)` once the completed build is in place. **Test**, model-only exports and **Publish** skip this hook.

If this hook fails, the build reports the error and the new local files stay in place.

`ctx.publicModel` is the same object you saw in `onGeneratePages`. `ctx.outputDir` and `ctx.exportDir` now point to the final folders, by default `_public` and `.webette/build/model`. Add files to the site in `onGeneratePages` so they’re included in the build.

The context also provides `rootDir`, `logger`, `pluginId`, `thisPluginConfig`, `sitemap`, `readState` and `saveState`. Each `sitemap` item has `loc`, `source` and sometimes `lastmod`.

`await ctx.readState()` returns JSON data or `undefined` on first use. `await ctx.saveState(value)` replaces the state in `.webette/plugins/credits.json` for our example. Keep secrets elsewhere.

## Context for other hooks

| Field on `ctx` | Use |
| --- | --- |
| `rootDir`, `outputDir`, `exportDir` | Site folder, working folder for pages and folder for the local model |
| `env`, `logger` | Tool settings and [log](/reference/logging/#from-a-plugin) |
| `webetteConfig`, `siteConfig` | Full configuration and its `site` section |
| `pluginId`, `pluginConfig`, `thisPluginConfig` | ID, all plugin settings and this plugin’s settings |
| `preview`, `modelOnly`, `readContent` | Live preview, model-only export and whether the engine reads files |
| `tags` | Functions for [filtering entries by tag](#filter-entries-with-ctx-tags) |
| `loadSharp()` | Promise for the image library or `null` if unavailable |
| `addExpectedOutput(path)`, `addExpectedDir(folder)` | Check that a file or directory written directly by the plugin exists in this build |

Use [writeOutput](#ongeneratepages) to target the right temporary folder. Avoid hard-coded paths to `_public`. Writing pages is forbidden when `modelOnly` is `true`.

### Filter entries with ctx.tags

In `onGeneratePages(site, ctx)`, consider an entry tagged `seedlings` and `kitchen` and another tagged only `kitchen`. We want just the first one for a public list.

```js
const { collections, rootEntries } = ctx.publicModel
const entries = ctx.tags.collect(collections, rootEntries)
const tags = ctx.tags.normalizeTags("seedlings, kitchen, seedlings")
const matches = ctx.tags.filter(entries, { tags, mode: "and" })
const labels = ctx.tags.collectAllTags(matches)
```

- `collect(collections, rootEntries)` gathers entries from collections and top-level entries. Here both lists come from the public model.
- `normalizeTags` accepts a comma-separated string or an array. It trims surrounding spaces and removes duplicates, returning `["seedlings", "kitchen"]` here.
- `filter` returns entries with all the tags in `"and"` mode. The default `"or"` mode would keep both entries. An empty list of tags lets every entry through.
- `collectAllTags` returns the distinct tags from the matching entries in sorted order. Here `labels` is `["kitchen", "seedlings"]`.

## Distribute a plugin

Put the module, README and license in a folder named after the plugin ID. Zip **the folder** so the recipient can extract it into `_plugins`.

To distribute a site that depends on the plugin, [create a format 2 cartridge](/developers/cartridge/#describe-the-cartridge).

See [the engine types](https://tangled.org/artwo.xyz/webette/blob/main/packages/engine/src/plugins/types.ts) for the full TypeScript signatures.
