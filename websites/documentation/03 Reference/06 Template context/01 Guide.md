# Template context

The [context](/reference/glossary/#context) is the data webette passes to Handlebars to render a page. Which fields you can read depends on the page and where you are in the template.

Take a site titled **My site**. It contains **My collection** and an entry called **My entry** with a Markdown block first.

<figure class="scope">
  <div><b>Collection index</b><code>collection.name → My collection</code><code>entries → list of entries</code>
    <div><b>Inside the entries loop</b><code>this.name → My entry</code></div>
  </div>
  <div><b>Entry page</b><code>entry.name → My entry</code><code>blocks → list of blocks</code>
    <div><b>Inside the blocks loop</b><code>this.type → markdown</code></div>
  </div>
  <figcaption>On each pass, this refers to the current item. The page determines which lists you can loop over.</figcaption>
</figure>

For the notation in `{{#each entries}}` or `{{> blocks}}`, see [Handlebars in webette](/reference/handlebars/).

## Shared context

This table describes site pages. Protected media folders get a [smaller context](#error-pages).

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

Inside `{{#each blocks}}`, the context changes to the current block. When you start this loop in an entry layout, you have three starting points.

| Expression | Starting point |
| --- | --- |
| `{{this.type}}` | The current block, for example a `markdown` block. |
| `{{../entry.name}}` | The context around the loop, where you can find the entry. |
| `{{@root.site.title}}` | The original page context, even inside several nested loops. |

For the first block of **My entry**, these expressions give you `markdown`, **My entry** and **My site**, in that order.

A partial receives the context where you call it. For example, calling `{{> blocks}}` in an entry layout gives the [`blocks.hbs` partial](/developers/templates/#create-a-partial) access to the `blocks` list. A `{{#each blocks}}` loop in that file can then read the blocks in the entry.

To name the list explicitly in the layout, write `{{> blocks blocks=blocks}}`. Here, `{{> blocks}}` is enough. Both calls pass the blocks intended for display.

> [!WARNING]
> `entry.blocks` also includes blocks left out by [`ignore.webt`](/features/draft-ignore-and-unlisted/#leave-out-a-block). Passing this full list to the course partial would show those blocks again.

For a search field in the browser, use the [public model](/reference/model-and-history/#the-public-model). The `site.publicModel` setting tells the theme whether `webette.json` will be available. [Add a title search](/cookbook/search-articles/) shows how to display the field when this setting is on.

## Wrapper

The [wrapper](/reference/glossary/#wrapper) surrounds each page. Inside `<main>`, `lookup` reads the name of the layout webette chose. The `>` sign inserts the corresponding partial.

[Read this expression from the inside out](/reference/handlebars/#select-the-partial-for-the-page).

```hbs
<!doctype html>
<html lang="{{site.lang}}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>
    {{#unless (eq entry.route "/")}}
      {{displayName entry}} ·
    {{/unless}}
    {{site.title}}
  </title>
  {{{iconsHead}}}
  <link rel="stylesheet" href="{{asset 'style.css'}}">
</head>
<body>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

[Triple braces](/reference/handlebars/#insert-html) insert the markup webette prepares for icons and the preview. The [theme lesson](/developers/templates/#link-the-css-in-the-wrapper) shows how to add the header and CSS.

## Entry

`entry` includes fields such as `name`, `description`, `tags`, `route` and any fields added by plugins. `collection` is present if the entry belongs to a collection.

Use `{{#if entry.isDraft}}Draft{{/if}}` to label a [draft](/features/draft-ignore-and-unlisted/#keep-a-draft) at the top of its page. When you [loop over the entries](/developers/first-site/#create-a-link-for-each-entry), you can read the field directly from the current entry. Use `{{#if isDraft}}Draft{{/if}}` next to its title.

The `blocks` list excludes blocks marked `skipRender`. `entry.blocks` retains the data the usual rendering loop skips.

`prevEntry` and `nextEntry` follow the order of listed entries. The first has no previous entry and the last has no next entry.

To add links at the foot of each entry, put this snippet after the list of blocks in the entry layout. You’ll need at least two listed entries in the collection to see a link.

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
- A tag index receives `tags`. A single tag page receives `tag` and `entries`. [See the tag layouts](/developers/tags-in-templates/#generate-tag-pages).

When there is an `index` folder, `entry` takes its data and uses the page address as `route`. Without that folder, the engine supplies only `name` and `route`. On the home page they are `Index` and `/`. For **My collection** they are `My collection` and `/my-collection/`.

## Error pages

In the [course wrapper](/developers/first-site/#give-the-browser-tab-a-title), the tab shows the name from `entry` followed by the site title, unless `entry.route` is `/`. The heading in the body comes from the layout.

| Page | `entry.name` and `entry.route` | Other data |
| --- | --- | --- |
| `404.html` with `notFound` | `Not found` and `/404` | No `collection`. The tab reads **Not found · My site**. |
| Unlisted collection index with `accessForbidden` | `Access forbidden` and the collection address | `collection` still contains the collection data. The layout gets no `entries` list to display. |
| Protected media folder with `accessForbidden` | `Access forbidden` and `/` | Reduced context without `collection` or `model`. The site title and language are available. The tab reads **My site**. |

For a media folder, the wrapper and layout receive only `site.title`, `site.lang`, `layoutName`, `entry.name`, `entry.route` and an empty `liveReloadScript`. They also get `templates.assetsBase` if the asset path is set. A link back to the home page can still use `site.title` here.

The [web server](/features/sitemap-and-server-settings/) determines the HTTP status.

### Customize the tab title

In the course wrapper’s `<title>`, replace the line `{{displayName entry}} ·` with this one.

```hbs
{{#if (eq entry.route "/404")}}Page not found{{else}}{{displayName entry}}{{/if}} ·
```

The condition checks `entry.route`. After the build, the tab for `404.html` reads **Page not found · My site**. Other entries keep their titles.

## Layout selection

Add this field to `templates` in [`webette.config.ts`](/reference/site-configuration/#templates-and-assets). Create the files under `_templates/layout` or keep just the rules you need.

```ts
"custom": {
  "index": {
    "root": "layout/home.hbs",
    "collections": "layout/section.hbs",
    "collection": { "my-collection": "layout/archive.hbs" }
  },
  "entry": { "my-collection/my-entry": "layout/project.hbs" }
},
```

| Page | Lookup order under `templates` |
| --- | --- |
| `/` | `custom.index.root` then `default.index` |
| `/my-collection/` | `custom.index.collection["my-collection"]`, `custom.index.collections` then `default.index` |
| `/my-collection/my-entry/` | `custom.entry["my-collection/my-entry"]` then `default.layout` |
| Top-level `/my-page/` | `default.layout` |

Collection and entry keys use [slugs](/reference/glossary/#slug). Entry keys combine both slugs with no leading or trailing `/`. To try one rule, [change the home page layout](/cookbook/change-the-home-page/#assign-the-layout-to-the-home-page).

`custom.entry` applies only to entries in a collection. To single out a top-level entry, check its address in the default layout with `{{#if (eq entry.route "/my-page/")}}…{{/if}}`.
