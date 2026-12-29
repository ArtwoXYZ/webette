# Write a plugin

A plugin can read the model, register a helper, write files or add pages. To install one of the existing plugins, start with [Plugins](/features/plugins/).

## Quick start

A plugin is a folder with an ESM file and a `README.md`. Place it in
`_plugins` at the site root. The readme describes the extension and must
include these four lines, with the appropriate values for your work.

```md
**Name**: My plugin
**Version**: 1.0.0
**Author**: Example
**License**: Apache-2.0
```

Name the file after the folder, for example `_plugins/stamp/stamp.js`.
Export an object with the hooks below. To enable the plugins in that folder,
use the following in `webette.config.ts`.

```ts
export default {
  plugins: { dir: "_plugins" },
  pluginConfig: { stamp: { text: "Made by hand" } },
};
```

To select individual plugins, use `plugins: ["_plugins/stamp/stamp.js"]`.
Review plugins before enabling them. Each runs with the same permissions
as the person running webette. A failed import or rendering hook stops the build and
keeps the previous output available.

## Hooks you can implement

- `onInit(ctx)` — after env/site load, before scan.
- `onScan(site, ctx)` — after scan/routes, before content resolution. Return a new site or mutate in place.
- `onResolved(site, ctx)` — after content resolution, before timestamps/export. Return a new site or mutate in place.
- `transformBlock(block, ctx)` — per-block mutation (depth-first). Return a new block or mutate. `ctx` includes the entry and its collection when it has one.
- `transformEntry(entry, ctx)` — per-entry mutation after blocks. Return a new entry or mutate. `ctx` includes the collection for a page within a section.
- `extendTemplates(handlebars, ctx)` — register helpers/partials/layouts before templates are compiled.
- `onGeneratePages(site, ctx)` — after tag pages, before sitemap. Use `ctx.renderPage` to generate arbitrary static pages. See [Generating static pages](#generating-static-pages) below.

- `onBuilt(site, ctx)` runs after the local site is on disk. A failure at this
  stage reports an error and leaves the completed local build in place.
  This hook is skipped for previews, model exports, copies prepared with **Host** and unsuccessful renders.

## Context (`ctx`)

After a full local build, `onBuilt` receives the site root, logger, plugin ID,
its own settings and the public `sitemap` entries (each has `loc`, `source`
and an optional `lastmod`). Use `await ctx.readState()` and
`await ctx.saveState(value)` to read or replace a local JSON receipt under
`.webette/plugins`. A template extension may also call `ctx.readState()`.
Keep tokens out of these files and out of site configuration.

For earlier hooks:
- `rootDir` — absolute site root.
- `env` — loaded `webette.tool.ts` config.
- `logger` — child logger for your plugin.
- `readContent` — whether the build is allowed to read block contents.
- `exportDir` — temporary location of this build’s model.
- `preview` — true for a live preview, including its initial build.
- `modelOnly` — true for a model export. Skip writing pages and media.
- `writeOutput(relativePath, textOrBytes)` — add a file to this build, for
  example `await ctx.writeOutput("feed.xml", xml)`. The path must be under
  the output directory. A file that already exists cannot be overwritten.
- `pluginId` — the ID of this plugin. Read its settings from `thisPluginConfig`.
- `addExpectedOutput(relativePath)` — whitelist one file (relative to output dir) so prune keeps it.
- `addExpectedDir(relativeDir)` — whitelist a whole directory/prefix under the output; all files inside are kept by prune.
- `addReservedRoute(segment)` — declare a top-level route segment as reserved. Any entry or collection with a matching slug will be auto-renamed with a warning. **Must be called in `onInit`, `onScan`, or `onResolved`** — calling it later (e.g. in `onGeneratePages`) is too late and emits a warning.

Extra in some hooks:
- `collection` (transformEntry/transformBlock)
- `entry` (transformBlock)
- `renderPage` (onGeneratePages only) — see below.

## Prune and assets

When `overwrite=replace-files`, webette deletes any file not expected. If your plugin writes assets or pages:
- Use `addExpectedOutput("assets/images/plugins/foo/thumb.webp")` for single files.
- Use `addExpectedDir("assets/images/plugins/foo")` if you generate many files under one folder.
Paths are relative to the output folder. Do not write to a hard-coded
`_public` path. Each render takes place in a temporary directory.
A file produced with `writeOutput` or `renderPage` is registered automatically.

## Template extensions

`extendTemplates(handlebars, ctx)` lets you add:
- helpers: `handlebars.registerHelper("name", fn)`
- partials: `handlebars.registerPartial("name", templateString)`
- layouts: write a file and register it as a partial. Reference it by name from templates.

Each render gets its own Handlebars instance. Helpers, partials and layouts
last for that build. A change to a local import is picked up on the next build.

## Simple example

Save this as `_plugins/stamp/stamp.js` alongside the README above. The plugin adds one text file to each full site render. The preview also writes it. A model export skips it.

```js
export default {
  pluginId: "stamp",
  async onGeneratePages(site, ctx) {
    const text = ctx.thisPluginConfig?.text ?? site.site.title
    await ctx.writeOutput("stamp.txt", text)
  },
}
```

Run **Build** and open `_public/stamp.txt`. With the settings above it reads **Made by hand**.

## Generating static pages

`onGeneratePages` is the hook for plugins that need to emit fully rendered static pages.

### `ctx.renderPage(opts)`

```ts
ctx.renderPage({
  route: string,       // root-relative URL, e.g. '/my-plugin/'
  layoutName: string,  // Handlebars layout partial name, e.g. 'entry'
  context?: Record<string, unknown>,  // extra data merged into the render context
}): Promise<boolean>   // true if the file was written (content changed)
```

**Behavior:**
- Converts `route` to a filesystem path under the output directory (`_public` by default).
- Merges `context` on top of the site's `renderBaseContext` (the same base passed to all pages). `layoutName` always wins over any `layoutName` that might be in `context`.
- Writes `<route>/index.html`. Calls `formatHtml` (pretty-print + live-reload injection when in serve mode).
- Automatically calls `addExpectedOutput` so `pruneOrphans` keeps the page even in `overwrite=replace-files` mode.

**Layout names** correspond to Handlebars partials registered from the `layout/` directory of your templates. For example:
- `'entry'` → `layout/entry.hbs`
- `'welcome'` → `layout/welcome.hbs`

If your plugin needs a custom layout, register it in `extendTemplates` via `handlebars.registerPartial('my-layout', templateString)` and then use `layoutName: 'my-layout'`.

### Reserving route segments

Use `ctx.addReservedRoute(segment)` in an **early hook** (`onInit`, `onScan`, or `onResolved`) to prevent the content scanner from assigning your plugin's route to a user entry or collection.

```js
onInit(ctx) {
  ctx.addReservedRoute("my-plugin"); // slug 'my-plugin' will be auto-renamed if used
},
```

### Example with a post layout

```js
export default {
  pluginId: "my-plugin",

  onInit(ctx) {
    ctx.addReservedRoute("my-plugin");
  },

  async onGeneratePages(site, ctx) {
    await ctx.renderPage({
      route: "/my-plugin/",
      layoutName: "post",
      context: {
        entry: { name: "My Plugin Page", route: "/my-plugin/" },
        blocks: [
          {
            id: "intro",
            type: "markdown",
            name: "intro",
            content: { html: "<p>Hello from my plugin!</p>" },
          },
        ],
      },
    });
  },
};
```
