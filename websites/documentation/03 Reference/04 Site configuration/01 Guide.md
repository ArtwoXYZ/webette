# webette.config.ts

`webette.config.ts` describes a site. It assigns templates to pages, enables plugins and controls how entries are sorted. This file lives at the top level of the site alongside the content folders.

> [!WARNING]
> The engine loads this TypeScript file on every [build](/reference/glossary/#build). It can run code on your computer. Read it before running a site you received from someone else.

## Minimal file

Use a default export for the configuration object. This example keeps the theme in `_templates`. Each path under `default` must match a file in your theme.

To create those files from scratch, follow [the first developer lesson](/developers/first-site/).

```ts
export default {
  "site": { "title": "My site", "lang": "en" },
  "templates": {
    "root": "_templates",
    "assets": { "dir": "assets", "publicBase": "/assets" },
    "default": {
      "wrapper": "wrapper/wrapper.hbs",
      "layout": "layout/entry.hbs",
      "index": "layout/index.hbs",
      "notFound": "layout/not-found.hbs",
      "accessForbidden": "layout/access-forbidden.hbs"
    }
  },
  "tags": { "generatePages": false }
};
```

The next examples add **fields to this object**. Insert a field just after `export default {`, before `"site"`. The comma at the end of the snippet separates those two fields. If the key already exists, edit its value instead of adding it twice.

> [!NOTE]
> [Sharing a cartridge](/reference/cartridge-format/#site-configuration)? The first example already uses the required format. Keep the object after `export default` valid JSON with double-quoted keys and no comma after the last field of each object. This lets the app check the paths without running the file.

## Site and collections

| Key | Purpose |
| --- | --- |
| `site.title`, `site.lang` | Default to `"My Webette site"` and `"en"`. Use `{{site.title}}` and `{{site.lang}}` in templates. |
| `site.url` | [Public site address](/features/sitemap-and-server-settings/#public-address), such as `"https://example.org"`. |
| `site.publicModel` | Defaults to `false`. Set to `true` for the theme to read the [public model](/reference/model-and-history/#the-public-model) at `/webette.json`. The [checkbox in the console](/reference/site-settings/#search-and-filters) controls this same setting. |
| `site.author` and custom fields | Available to templates. Keep passwords and tokens out of the model. |
| `collections` | Folder-specific rules. The key or its `path` field matches the relative path, including any numeric prefix. |

To serve the folder `My collection` at `/journal/`, give it an explicit name and slug. All its entry URLs change too. To change only the label, use [`name.webt`](/features/names-and-descriptions/#change-the-title).

```ts
"collections": {
  "journal": { "path": "My collection", "name": "Journal", "slug": "journal" }
},
```

To choose a different address while keeping the slug, add `"route": "archive"` to the `journal` rule. The collection keeps the slug `journal` and moves to `/archive/`. Giving another collection at the same level `"route": "archive"` too would create a conflict.

There’s no `route` field to set for an **entry** in this file. Its address follows the collection address and the [slug of its folder](/reference/names-and-addresses/#how-slugs-work). So `01 My entry` now lives at `/archive/my-entry/`.

## Sorting

`sorting.type` accepts `"name"`, `"created"` or `"updated"`. `sorting.order` takes `"asc"` or `"desc"`.

The default is ascending name order, including numeric prefixes. Use `sorting.collections`, `sorting.entries` and `sorting.blocks` to set each level separately.

To show the most recently revised entries first, target just `entries`. The blocks in each entry will keep their order. The collection slug here is `my-collection`. If you chose `journal` above, use that slug here.

```ts
"sorting": {
  "entries": {
    "custom": [{ "collection": "my-collection", "type": "updated", "order": "desc" }]
  }
},
```

An `entries.custom` rule targets a collection. A `blocks.custom` rule can also target an `entry`. To control the dates, [set the publication date](/features/tags-and-dates/#set-a-date).

## Templates and assets

Paths in `default` start at `templates.root`. Without a site override, the default template folder is `templates`.

The [minimal file](#minimal-file) uses `_templates`. Its `wrapper` provides the HTML document, `layout` renders entries, and `index` renders lists. `notFound` handles missing pages and `accessForbidden` handles denied access.

`templates.assets` copies the contents of `_templates/assets`. The [`asset` helper](/reference/template-helpers/#images-and-assets) uses `publicBase` to build URLs. Use `templates.custom` to [assign a layout to an index or entry](/reference/template-context/#layout-selection).

## Markdown and media

| Key | Purpose |
| --- | --- |
| `markdown.treatTxtAsMarkdown` | Set to `true` to process `.txt` files as Markdown too. |
| `markdown.headingShift` | Adjusts heading levels. With `1`, `#` becomes `<h2>`. |
| `markdown.externalLinks` | Defaults to `true`. External links open in a new tab. Use `false` to keep them in the current tab. |
| `markdown.remarkPlugins` | Array of remark plugins. Empty by default. |
| `images`, `audio`, `video` | [Formats, sizes and output folders](/reference/media-settings/#images). |

### Transform Markdown with remark

A remark plugin changes the text as webette reads it, before rendering HTML. This function adds an arrow to each level 2 heading at the top level in a block. Place it before `export default` on a regular site.

```ts
function sectionTitles() {
  return (tree: any) => {
    for (const node of tree.children) {
      if (node.type === "heading" && node.depth === 2) {
        node.children.unshift({ type: "text", value: "→ " })
      }
    }
  }
}
```

Add `markdown: { remarkPlugins: [sectionTitles] }` inside the exported object or extend your existing `markdown` field. You should see **→ My heading** for `## My heading`. The source file stays intact.

An imported remark plugin works the same way. To pass options, put a `[function, options]` pair in the array.

### Change headings in a cartridge

The [cartridge configuration](/reference/cartridge-format/#site-configuration) can’t contain functions or imports. To add the same arrow, keep the course configuration and edit the [reading time plugin](/developers/plugin/#calculate-reading-time).

In `reading-time.js`, insert this [hook](/reference/write-a-plugin/#transformblock) just before `transformEntry`.

```js
transformBlock(block, ctx) {
  if (!ctx.readContent || !block.content?.ast) return
  for (const node of block.content.ast.children) {
    if (node.type === "heading" && node.depth === 2) {
      node.children.unshift({ type: "text", value: "→ " })
    }
  }
},
```

At this point the engine has already read the Markdown. The hook changes the block’s syntax tree (`ast`) before rendering. Check the result on **My entry**. If you prefer to keep the remark function in the configuration, distribute the project in a regular archive.

## Tags

By default, webette generates tag pages. If your theme doesn’t yet have [both tag layouts](/developers/tags-in-templates/#generate-tag-pages), set `tags.generatePages: false`. You can still read the tags in `entry.tags`.

All four `tags.pages` options default to `true`. `siteIndex` and `siteTag` control the global index and individual tag pages. `collectionIndex` and `collectionTag` do the same inside each collection. Either `tags.enabled: false` or `tags.generatePages: false` turns off all these pages.

By default, `tagRoute` uses the current collection when `collectionTag` is on. Either `tags.scopedLinks: false` or `collectionTag: false` selects site-wide addresses for implicit links. [Match the template to the pages you generate](/developers/tags-in-templates/#choose-where-tag-links-go).

## Plugins

`plugins` accepts an array of file paths or an object such as `{ dir: "_plugins" }`. Keys in `pluginConfig` match plugin IDs. See [Install a plugin](/features/plugins/#install-a-plugin) for how to choose and check this code.

## Setting precedence

An absent file leaves defaults in place. A syntax error or invalid export stops the build.

If a change seems to have no effect, check [settings saved by the app](/reference/site-settings/#where-are-my-choices-saved). For the port or output folder, see the [tool configuration](/reference/tool-configuration/#which-file-loads).

For example, `site.title` says “My site” here and “My seedlings” in `webette.settings.json`. The template shows **My seedlings**. Reset the title in the app to get **My site** back.

For the port, the first value comes from `webette.tool.ts`. If that file says `4173` and the app saved `4200`, **Test** requests `4200`. The command `serve "/path/to/my-site" --port 4300` requests `4300` for that run. The next **Test** will request `4200` again.
