# webette.config.ts

`webette.config.ts` describes a site. It assigns templates to pages, enables plugins and controls how entries are sorted. This file lives at the top level of the site alongside the content folders.

> [!WARNING]
> The engine loads this TypeScript file on every [build](/reference/glossary/#build). It can run code on your computer. Read it before running a site you received from someone else.

## Minimal file

Use a default export for the configuration object. This example keeps the theme in `_templates`. Each path under `default` must match a file in your theme.

To create those files from scratch, follow [the second developer lesson](/developers/first-site/).

```ts
export default {
  site: { title: "My site", lang: "en" },
  templates: {
    root: "_templates",
    assets: { dir: "assets", publicBase: "/assets" },
    default: {
      wrapper: "wrapper/wrapper.hbs",
      layout: "layout/entry.hbs",
      index: "layout/index.hbs",
      notFound: "layout/not-found.hbs",
      accessForbidden: "layout/access-forbidden.hbs",
    },
  },
  tags: { generatePages: false },
};
```

The remaining snippets are **fields inside this object**. Replace the corresponding field if it already exists.

> [!NOTE]
> To [share the site as a cartridge](/reference/cartridge-format/#site-configuration), use JSON after `export default`, with double quotes around keys and no trailing commas. The app can then check the paths without running the file.

## Site and collections

| Key | Purpose |
| --- | --- |
| `site.title`, `site.lang` | Default to `"My Webette site"` and `"en"`. Use `{{site.title}}` and `{{site.lang}}` in templates. |
| `site.url` | [Public site address](/features/sitemap-and-server-settings/#public-address), such as `"https://example.org"`. |
| `site.author` and custom fields | Available to templates. Keep passwords and tokens out of the model. |
| `collections` | Folder-specific rules. The key or its `path` field matches the relative path, including any numeric prefix. |

To serve the folder `My collection` at `/journal/`, give it an explicit name and slug. All its entry URLs change too. To change only the label, use [`name.webt`](/features/names-and-descriptions/#change-the-title).

```ts
collections: {
  journal: { path: "My collection", name: "Journal", slug: "journal" },
},
```

## Sorting

`sorting.type` accepts `"name"`, `"created"` or `"updated"`. `sorting.order` takes `"asc"` or `"desc"`.

The default is ascending name order, including numeric prefixes. Use `sorting.collections`, `sorting.entries` and `sorting.blocks` to set each level separately.

To show the most recently revised entries first, target just `entries`. The blocks in each entry will keep their order. The collection slug here is `my-collection`. If you chose `journal` above, use that slug here.

```ts
sorting: {
  entries: {
    custom: [{ collection: "my-collection", type: "updated", order: "desc" }],
  },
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
| `markdown.externalLinks` | With `false`, external links open in the current tab. |
| `markdown.remarkPlugins` | remark plugins for Markdown processing. Install the required packages in the build environment. |
| `images`, `audio`, `video` | [Formats, sizes and output folders](/reference/media-settings/#images). |

## Tags

By default, webette generates tag pages. If your theme doesn’t yet have [both tag layouts](/developers/tags-in-templates/#generate-tag-pages), set `tags.generatePages: false`. You can still read the tags in `entry.tags`.

`tags.pages` accepts `siteIndex` and `siteTag` for the site, `collectionIndex` and `collectionTag` for each collection. Each is a boolean.

`tags.scopedLinks: false` favors site-wide pages for implicit links. Check that you generate the matching destinations.

## Plugins

`plugins` accepts an array of file paths or an object such as `{ dir: "_plugins" }`. Keys in `pluginConfig` match plugin IDs. See [Install a plugin](/features/plugins/#install-a-plugin) for how to choose and check this code.

## Setting precedence

An absent file leaves defaults in place. A syntax error or invalid export stops the build.

If a change seems to have no effect, check [settings saved by the app](/reference/site-settings/#where-are-my-choices-saved). For the port or output folder, see the [tool configuration](/reference/tool-configuration/#which-file-loads).
