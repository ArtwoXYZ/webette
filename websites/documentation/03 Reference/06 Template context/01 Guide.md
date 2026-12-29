# Template context

A wrapper holds the document. A layout draws the page inside the wrapper. A partial can be reused by several layouts. Paths below assume `templates.root` is `_templates`.

## The wrapper

Save this example in `_templates/wrapper/wrapper.hbs`. The layout name is chosen before the wrapper runs.

```hbs
<!doctype html>
<html lang="{{site.lang}}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{displayName entry}} · {{site.title}}</title>
    {{{iconsHead}}}
  </head>
  <body>
    <main>{{> (lookup . "layoutName")}}</main>
    {{{liveReloadScript}}}
  </body>
</html>
```

`iconsHead` carries the generated icon links. `liveReloadScript` carries the preview script. Use double braces for ordinary text. Triple braces insert HTML directly. Keep those for markup you trust.

## In every page

- `model` is the full [site model](/reference/model-and-history/). It can contain unlisted material.
- `site` carries your site fields plus `createdAt`, `updatedAt` and `fingerprint`.
- `collections` gives you the collections. The home page receives a filtered list for its index.
- `entry` identifies the current page. An automatic index can supply just a name and a route.
- `layoutName` gives the name of the selected partial. `buildTime` gives the time the site was generated.
- `templates.assetsBase` is set when the template has an asset directory.
- `tagPagesEnabled` and `tagScopeByCollection` describe the tag page settings.

## On an entry

Use `blocks` in the order you want to show the content. webette filters out blocks marked `skipRender`. Your layout can also skip `content.meta.renderedInline` to avoid repeating pictures used by Markdown. The `collection` object exists for entries in a collection. A top-level page has no parent collection.

The optional `prevEntry` and `nextEntry` objects let a reader stay in the same section. Each has an ID, a name, a route and sometimes a display name. The order follows the collection. Unlisted entries stay out, as do drafts when drafts are hidden.

```hbs
<nav aria-label="Read on">
  {{#if prevEntry}}
    <a href="{{prevEntry.route}}">← {{displayName prevEntry}}</a>
  {{/if}}
  {{#if nextEntry}}
    <a href="{{nextEntry.route}}">{{displayName nextEntry}} →</a>
  {{/if}}
</nav>
```

## On an index

The home page gets `rootEntries` and `collections`. The collection page gets `collection` and `entries`. Both can receive introduction `blocks` from an `index` folder. Use the filtered lists when making public indexes. A [navigation plan](/reference/navigation-plans/) gives you more control over the order.

## Choosing a layout

Add these fields inside `templates` next to `root` and `default`. This example assumes the files exist under `_templates/layout`.

```ts
custom: {
  index: {
    root: "layout/home.hbs",
    collections: "layout/section.hbs",
    collection: { posts: "layout/archive.hbs" },
  },
  entry: { "posts/welcome": "layout/letter.hbs" },
},
```

The home page tries `custom.index.root` before `default.index`. A collection tries its own slug, then `custom.index.collections`, then `default.index`. The entry key joins a collection slug and an entry slug. Top-level entries use `default.layout`.

For shared markup, save a file like `partial/byline.hbs` and write `{{> byline}}` where it belongs. Look up [template helpers](/reference/template-helpers/) for formatting, images and links.
