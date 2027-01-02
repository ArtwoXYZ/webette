# Template data

| Page | Specific variables |
| --- | --- |
| [Home page](#indexes-and-tags) | `collections`, `rootEntries`, `blocks` |
| [Collection index](#indexes-and-tags) | `collection`, `entries`, `blocks` |
| [Entry](#entry) | `entry`, `blocks`, `collection` if present, `prevEntry`, `nextEntry` |
| [Tag index](#indexes-and-tags) | `tags` |
| [Tag page](#indexes-and-tags) | `tag`, `entries` |
| [Error](#error-pages) | Depends on the error |

[Handlebars quick reference](/reference/handlebars/) · [webette helpers](/reference/template-helpers/)

## Shared context

| Field | What it holds |
| --- | --- |
| `site` | The configured `site` fields plus `createdAt`, `updatedAt` and `fingerprint`. |
| `entry` | The entry or index being rendered. An automatic index may only have a `name` and a `route`. |
| `collections` | The site’s collections. On the home page and collection indexes, this list leaves out unlisted collections and entries. |
| `model` | The [full model](/reference/model-and-history/#find-entries-and-indexes) used to create the page. It includes unlisted entries. Use [`menu`](/reference/navigation-plans/#automatic-menu) for public links. |
| `layoutName` | The name of the [partial](/reference/glossary/#partial) selected as the layout. For `layout/entry.hbs` this is `entry`. |
| `buildTime` | The date and time of the [build](/reference/glossary/#build). Use [`{{formatDate buildTime}}`](/reference/template-helpers/#dates-and-calculations) to display the date. |
| `templates.assetsBase` | The public path to theme assets, for example `/assets`. |
| `iconsHead` | The icon links to insert in `<head>`. |
| `liveReloadScript` | The script that refreshes the preview. This field is empty when you build the site for publication. |
| `tagPagesEnabled` | Whether webette generates tag pages. |
| `tagScopeByCollection` | Whether links to tags depend on the collection. |

### Read data inside a loop

Inside `{{#each blocks}}`, `this` is the current block.

| Expression | Starting point |
| --- | --- |
| `{{this.type}}` | The current block, for example a `markdown` block. |
| `{{../entry.name}}` | The context around the loop, where you can find the entry. |
| `{{@root.site.title}}` | The original page context, even inside several nested loops. |

A partial inherits the context of its caller. `{{> card entry}}` sets the entry as the partial’s context. `{{> card title=entry.name}}` adds a `title` field to the current context.

## Wrapper

The [wrapper](/reference/glossary/#wrapper) receives the same data as the layout. `{{> (lookup . "layoutName")}}` inserts the [selected layout](#layout-selection). The stylesheet `style.css` is in [theme assets](/themes/theme-assets/).

On a collection index, `entry.route` and `collection.route` match. Use `{{displayName collection}}` for the tab title to show the collection name even when `index/` has its own blocks.

```hbs
<!doctype html>
<html lang="{{site.lang}}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>
    {{#unless (eq entry.route "/")}}
      {{#if (eq entry.route collection.route)}}
        {{#if collection.isUnlisted}}Access denied{{else}}{{displayName collection}}{{/if}}
      {{else}}
        {{displayName entry}}
      {{/if}}
      ·
    {{/unless}}
    {{site.title}}
  </title>
  {{{iconsHead}}}
  {{renderSocialHead}}
  <link rel="stylesheet" href="{{asset 'style.css'}}">
</head>
<body>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

## Entry

| Field | Value |
| --- | --- |
| `entry.name`, `entry.rawName` | Name without the number, full folder name |
| `entry.displayName`, `entry.description` | Contents of `name.webt` and `description.webt` when present |
| `entry.route`, `entry.slug` | Page address, entry [slug](/reference/glossary/#slug) |
| `entry.tags` | Array of tags from `tag.webt` |
| `entry.isDraft`, `entry.isUnlisted` | [Visibility flags](/features/draft-ignore-and-unlisted/) |
| `entry.createdAt`, `entry.updatedAt` | Creation and modification dates |
| `entry.blocks` | All blocks in the entry |
| `blocks` | Blocks to render, excluding those marked `skipRender` |
| `collection` | Entry’s collection. Absent outside a collection |
| `prevEntry`, `nextEntry` | Previous and next visible entries, with `id`, `name`, `displayName` and `route` |

A [plugin](/reference/write-a-plugin/#transformentry) can add fields to `entry`.

### Previous and next entries

Links follow the order within a collection or among entries outside collections. The first and last entries lack a neighbor on one side.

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

### Blocks

Inside [`{{#each blocks}}`](/reference/handlebars/#text-and-image-blocks), `type` determines how to read `content`.

| Field | Value |
| --- | --- |
| `name`, `rawName`, `ext` | Block name, full name, extension |
| `content.raw`, `content.html` | Source text and rendered Markdown HTML |
| `route` | [Media](/developers/media-in-templates/) address |
| `content.data.items` | [Navigation block](/reference/navigation-plans/) links |
| `subBlocks` | Blocks in a subfolder |

## Indexes and tags

On an [index](/features/navigation-and-indexes/), `entry` holds the data from the `index/` folder. Without this folder, an automatic index provides only `entry.name` and `entry.route`. On the home page these are `Index` and `/`.

The `entries` and `rootEntries` lists on indexes omit unlisted entries. Inside `{{#each collections}}`, `entries` refers to the current collection’s entries and `assets` to its [media](/features/collection-assets/).

[Tag layouts](/developers/tags-in-templates/#generate-tag-pages) also receive `collection` for collection-specific pages.

## Error pages

| Case | `entry.name` | `entry.route` |
| --- | --- | --- |
| `404.html`, `notFound` layout | `Not found` | `/404` |
| Unlisted collection, `accessForbidden` layout | `Access forbidden` | Collection address. `collection` is available, without an `entries` list to render |
| Protected media folder | `Access forbidden` | `/` |

Media folders receive only `site.title`, `site.lang`, `layoutName`, `entry.name`, `entry.route` and an empty `liveReloadScript`, plus `templates.assetsBase` when set. The [server](/features/sitemap-and-server-settings/) determines the HTTP status.

### Customize the tab title

In the wrapper’s `<title>` in place of `{{displayName entry}}`.

```hbs
{{#if (eq entry.route "/404")}}Page not found{{else}}{{displayName entry}}{{/if}}
```

## Layout selection

In [`webette.config.ts`](/reference/site-configuration/#templates-and-assets), webette checks the `templates` rules in the order shown from left to right.

| Page | Priority |
| --- | --- |
| `/` | `custom.index.root` → `default.index` |
| `/info/` | `custom.index.collection["info"]` → `custom.index.collections` → `default.index` |
| `/info/hours/` | `custom.entry["info/hours"]` → `default.layout` |
| `/contact/` outside collections | `default.layout` |

Keys use slugs. Paths start in `templates.root`.

```ts
"custom": {
  "index": {
    "root": "layout/home.hbs",
    "collections": "layout/section.hbs",
    "collection": { "info": "layout/archive.hbs" }
  },
  "entry": { "info/hours": "layout/project.hbs" }
},
```

To target a root entry in the default layout, use `{{#if (eq entry.route "/contact/")}}…{{/if}}`.
