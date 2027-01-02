# webette.config.ts

At the site root, `webette.config.ts` exports a TypeScript object. A missing file leaves defaults in place. Syntax errors or invalid exports stop the build.

> [!WARNING]
> The engine runs this file. Review any code you received before previewing or building a site.

## Minimal file

Configuration for a theme in `_templates/` with five templates and no tag pages.

```ts
export default {
  "site": { "title": "Archives", "lang": "en" },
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

The following fragments are properties of the exported object. [Cartridges](/reference/cartridge-format/#site-configuration) require a JSON object after `export default`.

## Site and collections

| Key | Purpose |
| --- | --- |
| `site.title`, `site.lang` | Default to `"My Webette site"` and `"en"`. Use `{{site.title}}` and `{{site.lang}}` in templates. |
| `site.url` | [Public site address](/features/sitemap-and-server-settings/#public-address), such as `"https://example.org"`. |
| `site.icons.source` | Source image for the favicon, e.g. `"_templates/assets/icon.png"`. The path starts at the site folder. Put `{{{iconsHead}}}` in the [wrapper](/reference/template-context/#wrapper). |
| `site.social.image` | Public URL of the sharing image, e.g. `"/assets/share.jpg"`. In `<head>`, [`{{renderSocialHead}}`](/reference/template-helpers/#html-document) uses `site.url` to complete the URL. |
| `site.publicModel` | Defaults to `false`. Set to `true` for the theme to read the [public model](/reference/model-and-history/#the-public-model) at `/webette.json`. The [checkbox in the console](/reference/site-settings/#search-and-filters) controls this same setting. |
| `site.author` and custom fields | Available to templates. Keep passwords and tokens out of the model. |
| `collections` | Folder-specific rules. The key or its `path` field matches the relative path, including any numeric prefix. |

```ts
"collections": {
  "info": {
    "path": "01 Info",
    "name": "Info",
    "slug": "info",
    "route": "archives"
  }
},
```

| `collections.info` | Use |
| --- | --- |
| `path` | Source folder, including its number. Defaults to the rule key |
| `name` | Collection name |
| `slug` | Key used by sorting and layouts |
| `route` | Optional URL segment overriding the slug |

This rule gives the collection `/archives/` and the entry `01 Hours` the address `/archives/hours/`. Entries have no individual `route` override. To change only the title use [`name.webt`](/features/names-and-descriptions/).

## Sorting

| `sorting` | Values | Default |
| --- | --- | --- |
| `type` | `"name"`, `"created"`, `"updated"` | `"name"` |
| `order` | `"asc"`, `"desc"` | `"asc"` |
| `collections`, `entries`, `blocks` | `{ type, order }` per level | General sort |
| `entries.custom` | Rules by `collection` (slug) | `[]` |
| `blocks.custom` | Rules by `collection` or `entry` | `[]` |

Info entries by modification date, newest first.

```ts
"sorting": {
  "entries": {
    "custom": [{ "collection": "info", "type": "updated", "order": "desc" }]
  }
},
```

## Templates and assets

Paths in `templates.default` and `templates.custom` start from `templates.root`. These are the engine defaults without configuration.

| Key in `templates` | Default | Role |
| --- | --- | --- |
| `root` | `templates` | Theme folder |
| `default.wrapper` | `wrapper/wrapper.hbs` | HTML document |
| `default.layout` | `layout/post.hbs` | Entry |
| `default.index` | `layout/index.hbs` | Home and collections |
| `default.notFound` | `layout/not-found.hbs` | `404.html` |
| `default.accessForbidden` | `layout/access-forbidden.hbs` | Access denied |

- `templates.custom` — [Page or collection layout](/reference/template-context/#layout-selection).
- `templates.assets.dir`, `templates.assets.publicBase` — [Folder to copy and public URL prefix](/themes/theme-assets/).

## Markdown and media

| Key | Default | Role |
| --- | --- | --- |
| `markdown.treatTxtAsMarkdown` | `true` | Parse `.txt` as Markdown |
| `markdown.headingShift` | `0` | Shift heading levels. With `1`, `#` becomes `<h2>` |
| `markdown.externalLinks` | `true` | Open external links in a new tab |
| `markdown.remarkPlugins` | `[]` | Transformations before HTML rendering |

[`images`, `audio`, `video`](/reference/media-settings/) — Formats, variants and output folders.

### Transform Markdown with remark

To prefix level-two headings with an arrow, define this function before `export default`.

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

In the exported object, `markdown: { remarkPlugins: [sectionTitles] }` enables the function. Each item can also be a `[function, options]` pair.

### Change headings in a cartridge

In a format 2 cartridge, the plugin’s [`transformBlock`](/reference/write-a-plugin/#transformblock) hook can apply the same transformation. Site configuration stays a JSON object.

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

## Tags

| Key | Default | Effect |
| --- | --- | --- |
| `tags.enabled`, `tags.generatePages` | `true` | Setting either to `false` disables pages. `entry.tags` stays available |
| `tags.pages.siteIndex`, `tags.pages.siteTag` | `true` | Site tag index and tag pages |
| `tags.pages.collectionIndex`, `tags.pages.collectionTag` | `true` | Collection tag indexes and tag pages |
| `tags.scopedLinks` | `true` | `tagRoute` prefers the current collection if `collectionTag` is active |

[Tag layouts and links](/developers/tags-in-templates/)

## Plugins

[`plugins`](/reference/write-a-plugin/#load-a-plugin) accepts a list of paths or `{ "dir": "_plugins" }`. [`pluginConfig`](/plugins/plugin-settings/) groups options by plugin ID.

## Setting precedence

For the same option, the first available value wins.

1. [Current command option](/reference/command-line/)
2. [`webette.settings.json`](/reference/site-settings/) · Saved console setting
3. `webette.config.ts` · Site configuration
4. [`webette.tool.ts`](/reference/tool-configuration/) · Tool settings
5. Engine defaults
