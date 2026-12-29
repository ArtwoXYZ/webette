# Template helpers

webette adds helpers to the usual Handlebars set. Read [Template context](/reference/template-context/) to check which objects are available on a page.

## Find a value

- `eq a b` and `neq a b` compare two values strictly. `in value list` checks membership of an array.
- `first list` returns the first item. `firstBlockOfType blocks "image"` returns the first image block.
- `withCollection` takes a collection slug, ID or route. `withEntry` accepts an entry slug, ID or route. Prefer a route if more than one entry has the same name.
- `menu` builds a tree for the page. See [Navigation plans](/reference/navigation-plans/).

```hbs
{{#withEntry "/posts/welcome/"}}
  <a href="{{route}}">{{displayName this}}</a>
  {{#if @collection}} · {{displayName @collection}}{{/if}}
{{/withEntry}}
```

## Display a name

`displayName` prefers a label from `name.webt`, then the object's name. Use `upper`, `lower`, `capitalize` and `titleCase` for letter case. `truncate` cuts long text at a character limit and appends a dot. `match` returns a regular expression's first capture or the match itself.

```hbs
{{displayName entry}}
{{upper site.title}}
{{truncate entry.description 90}}
{{match "Issue 24" "([0-9]+)"}}
```

`nl2br` turns line breaks into HTML breaks. `safe` inserts raw HTML. Only use these helpers with trusted content. To keep plain text escaped and still show line breaks, use double braces and `white-space: pre-line` in your CSS.

## Dates and calculations

`formatDate` uses the site language unless you set `locale`. `fromNow` computes a phrase such as “yesterday” at build time. It stays that way until the next build.

```hbs
{{formatDate entry.createdAt dateStyle="long"}}
{{formatDate entry.updatedAt locale="fr" timeStyle="short"}}
{{fromNow entry.updatedAt}}
```

Use `add`, `subtract`, `multiply` and `divide` for two numbers. `percent` takes a part, a total and an optional number of decimal places. `{{percent 1 3 2}}` gives `33.33`.

## Tags

Use `getCollectionTags collection` or `getSiteTags` to collect topics. `collectAllEntries collections` gathers entries. `filterByTag` accepts `tags` and a `mode` of `"and"` or `"or"`. `slugifyTag` makes the slug and `tagRoute` builds the address. Enable [tag pages](/features/tags-and-dates/) before linking to them.

```hbs
{{#each entry.tags}}
  <a href="{{tagRoute this}}">{{this}}</a>
{{/each}}
```

## Images and template assets

`imageSrc` gives you the URL of a variant. `image` writes an image element. Set `figure=true` for a figure with a caption. Other options include `alt`, `class`, `title`, `loading`, `sizes` and `figureClass`. The helper uses the available variants to build a source set.

```hbs
{{#with (firstBlockOfType blocks "image")}}
  {{image this variant="medium" alt="The pier at dawn" figure=true caption="6 am"}}
{{/with}}
```

`asset` joins a theme file to its public base. `renderLayout` renders a layout partial with the current context.

```hbs
<link rel="stylesheet" href="{{asset 'css/style.css'}}">
```
