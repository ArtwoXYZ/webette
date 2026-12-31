# Template context

The **context** is the object webette passes to Handlebars to produce an HTML page. On the index at `/my-collection/`, `entries` lists the entries. At `/my-collection/my-entry/`, `entry` represents **My entry** and `blocks` holds its blocks.

## Shared context

| Expression | Data |
| --- | --- |
| `site` | The configured `site` fields plus `createdAt`, `updatedAt` and `fingerprint`. |
| `entry` | The entry or index being rendered. An automatic index may only have a `name` and a `route`. |
| `collections` | Site collections. The home page gets a filtered list. |
| `model` | [Full model](/reference/model-and-history/#find-entries-and-indexes), including unlisted entries. Prefer [`menu`](/reference/navigation-plans/#automatic-menu) for public links. |
| `layoutName`, `buildTime` | Name of the selected layout partial and time of the build. |
| `templates.assetsBase` | Public base path for theme assets, when configured. |
| `iconsHead`, `liveReloadScript` | Icon links and the script that reloads the preview. |
| `tagPagesEnabled`, `tagScopeByCollection` | Whether tag pages are enabled and whether links use the collection scope. |

Inside `{{#each blocks}}`, `this` is the block, `../entry` goes up a level and `@root.site.title` starts from the original context. A partial receives the current context. Use `{{> blocks blocks=entry.blocks}}` to pass a different list explicitly.

## Wrapper

`_templates/wrapper/wrapper.hbs` surrounds each page. Here `lookup` reads the name of the selected layout and `>` inserts that partial into `<main>`.

```hbs
<!doctype html>
<html lang="{{site.lang}}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{#unless (eq entry.route "/")}}{{displayName entry}} · {{/unless}}{{site.title}}</title>
  {{{iconsHead}}}
  <link rel="stylesheet" href="{{asset 'style.css'}}">
</head>
<body>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

Double braces escape text. Triple braces insert raw HTML. Reserve them for markup you control. [Create a theme](/developers/templates/#link-the-css-in-the-wrapper) shows how to share a header and CSS.

## Entry

`entry` includes fields such as `name`, `description`, `tags`, `route` and any fields added by plugins. `collection` is present if the entry belongs to a collection. The `blocks` list excludes blocks marked `skipRender`. `entry.blocks` retains the data the usual rendering loop skips.

`prevEntry` and `nextEntry` follow the order of listed entries. The first has no previous entry and the last has no next entry. Try this snippet after `{{> blocks}}` in `layout/entry.hbs` with [two entries](/cookbook/write-a-first-post/#create-a-second-entry).

```hbs
<nav aria-label="More entries">
  {{#if prevEntry}}
    <a href="{{prevEntry.route}}">← {{displayName prevEntry}}</a>
  {{/if}}
  {{#if nextEntry}}
    <a href="{{nextEntry.route}}">{{displayName nextEntry}} →</a>
  {{/if}}
</nav>
```

## Indexes and tags

- The home page receives `rootEntries` and `collections`. Within a loop over `collections`, each collection provides its own `entries`.
- A collection index receives `collection` and `entries`. These public lists omit unlisted entries.
- Both indexes also receive `blocks` when the author creates an [`index` folder](/features/navigation-and-indexes/#introduce-a-collection).
- A tag index receives `tags`. A single tag page receives `tag` and `entries`. [See the tag layouts](/features/tags-and-dates/#generate-tag-pages).

## Layout selection

Add this field to `templates` in [`webette.config.ts`](/reference/site-configuration/#templates-and-assets). Create the files under `_templates/layout` or keep just the rules you need.

```ts
custom: {
  index: {
    root: "layout/home.hbs",
    collections: "layout/section.hbs",
    collection: { "my-collection": "layout/archive.hbs" },
  },
  entry: { "my-collection/my-entry": "layout/project.hbs" },
},
```

| Page | Lookup order under `templates` |
| --- | --- |
| `/` | `custom.index.root` then `default.index` |
| `/my-collection/` | `custom.index.collection["my-collection"]`, `custom.index.collections` then `default.index` |
| `/my-collection/my-entry/` | `custom.entry["my-collection/my-entry"]` then `default.layout` |
| Top-level `/my-page/` | `default.layout` |

Collection and entry keys are slugs. Entry keys combine both slugs with no leading or trailing `/`. To try one rule, [change the home page layout](/cookbook/change-the-home-page/#assign-the-layout-to-the-home-page).
