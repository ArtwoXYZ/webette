# webette helpers

A [helper](/reference/glossary/#helper) is a function you call in a [template](/reference/glossary/#template). webette provides helpers to display a title, choose an image or format a date.

In `{{displayName entry}}`, `displayName` is the helper name and `entry` is its argument. The return value takes the place of the expression in the HTML.

## Handlebars helpers

Two helpers work together in `{{#if (eq type "image")}}`.

- webette provides `eq`. It compares the block’s `type` with `"image"` and returns `true` or `false`.
- Handlebars provides `if`. The [parentheses](/reference/handlebars/#pass-a-result-to-another-helper) pass that result to `if`, which renders the next section if it’s `true`.

The [Handlebars guide](https://handlebarsjs.com/guide/builtin-helpers.html) covers built-in helpers such as `each`, `if`, `unless` and `lookup`. The tables below cover the helpers webette adds.

## Names and values

The available arguments depend on the [page context](/reference/template-context/#shared-context).

| Call | Result |
| --- | --- |
| `displayName entry` | Title from [`name.webt`](/features/names-and-descriptions/#change-the-title), falling back to `name`. With no argument, uses the current object. |
| `eq a b`, `neq a b` | Strict equality or inequality. |
| `in "seedlings" entry.tags` | True when the array contains `"seedlings"`. |
| `first entries` | First item in an array. |
| `firstBlockOfType blocks "image"` | First block of this type at the given level. |

## Entries and collections

`withEntry` and `withCollection` look up a target by slug, ID or route. Inside the block, `this` is the result.

These helpers search the full model, including [unlisted](/features/draft-ignore-and-unlisted/#share-a-page-by-address) entries and collections. Two collections can contain entries with the same slug. In that case `withEntry` takes the first match. Use the full route to pick a specific entry.

If two entries have the same slug, supply the whole route. A missing target produces no output.

If `My collection` contains `01 My entry`, this code produces a “My entry” link followed by “· My collection”. Inside `withEntry`, `@collection` is the collection the entry belongs to.

```hbs
{{#withEntry "/my-collection/my-entry/"}}
  <a href="{{route}}">{{displayName this}}</a>
  {{#if @collection}} · {{displayName @collection}}{{/if}}
{{/withEntry}}
```

Suppose `Archive` contains a `Photos` collection with `My entry` in it. Put `unlisted.webt` in **Archive** and the automatic menu omits that whole branch. `{{#withEntry "/archive/photos/my-entry/"}}` still finds the entry. To leave it out of your own lists, [check its visibility](/reference/write-a-plugin/#filter-entries-with-ctx-tags).

For nested links, see [`menu` and its options](/reference/navigation-plans/#automatic-menu).

## Text and HTML

- `upper` and `lower` change the case of the whole string. `capitalize` uppercases the first letter. `titleCase` works word by word.
- `{{truncate entry.description 90}}` keeps the first 90 characters of a longer description, then appends a period. The period is **extra**. For example, `{{truncate "Seeds" 3}}` gives `See.`. Text that fits stays unchanged.
- `{{match "Entry 24" "([0-9]+)"}}` returns `24`. A third argument sets the regex flags. The result is the first captured group, the full match if there’s no group, or an empty string on failure.
- `safe` inserts raw HTML. `nl2br` converts line breaks to `<br>` and passes through other HTML. Reserve both for trusted content. To keep line breaks in plain text, use `{{content.raw}}` and `white-space: pre-line` in CSS.

## Dates and calculations

`formatDate` uses the site language unless you pass `locale`. Both `dateStyle` and `timeStyle` accept `short`, `medium`, `long` or `full`.

`fromNow` calculates a relative time during the build. “Yesterday” stays “yesterday” until you rebuild.

```hbs
{{formatDate entry.createdAt dateStyle="long"}}
{{formatDate entry.updatedAt locale="en" timeStyle="short"}}
{{fromNow entry.updatedAt}}
```

`add`, `subtract`, `multiply` and `divide` take two numbers. `{{percent 1 3 2}}` returns `33.33`. The third argument sets the decimal places. Division by zero returns an empty string.

## Tags

In `layout/index.hbs`, inside `{{#if collection}}`, this loop selects entries with **both** tags.

```hbs
{{#each (filterByTag entries tags="seedlings,kitchen" mode="and")}}
  <a href="{{route}}">{{displayName this}}</a>
{{/each}}
```

`filterByTag` takes an array or a comma-separated list of tags. With the default `mode="or"`, one match is enough.

To filter site-wide, call `(collectAllEntries collections)` **in the page context** in place of `entries`. The helper collects entries from the supplied collections and adds top-level entries from `model.rootEntries`. It excludes unlisted entries and collections.

Inside a loop, `this` changes. Build the list before entering the loop so the helper can still access the model. During **Test**, the list may include drafts.

`getSiteTags` and `getCollectionTags collection` list tags. `slugifyTag` returns the slug and `tagRoute` the URL. [Enable tag pages](/developers/tags-in-templates/#generate-tag-pages) before linking to them.

With `tags.pages.collectionTag` set to `false`, `{{tagRoute this}}` gives a global address like `/tag/seedlings/`. Passing a collection explicitly asks for a local address even when that page is missing. [Choose where tag links go](/developers/tags-in-templates/#choose-where-tag-links-go).

## Images and assets

`imageSrc` returns a URL and `image` outputs HTML. Pass `variant="medium"` to either for this [variant](/reference/media-settings/#choose-a-variant). Here `with` skips the block if the page has no photo.

```hbs
{{#with (firstBlockOfType blocks "image")}}
  {{image this variant="medium" alt="Three pots by the window" figure=true caption="Planting day"}}
{{/with}}
```

`image` accepts `alt`, `class`, `id`, `title`, `loading`, `decoding`, `sizes` and `data-*` attributes. With `figure=true`, `caption` provides the caption and `figureClass` sets the container class.

For a picture visible when the page opens, `{{image this alt=name loading="eager"}}` asks for immediate loading. Otherwise the helper uses `lazy`. For a missing block or an `audio` block, both `image` and `imageSrc` return an empty string.

`{{asset 'style.css'}}` gives `/assets/style.css` when [`templates.assets.publicBase`](/reference/site-configuration/#templates-and-assets) is `"/assets"`. With no public base, the helper returns `style.css`.

## HTML document

`{{renderLayout layoutName}}` renders a [partial](/reference/glossary/#partial) with the root context. In a [wrapper](/reference/template-context/#wrapper), you can also select the partial dynamically with `{{> (lookup . "layoutName")}}`.

In `<head>`, `{{renderSocialHead}}` adds Open Graph and Twitter sharing metadata if `site.social` is configured.

Extend `site` in `webette.config.ts`. The helper uses this default description when it can’t find a more specific one.

```ts
"site": {
  "title": "My site",
  "lang": "en",
  "social": {
    "defaultDescription": "A year of growing seedlings",
    "injectHead": true
  }
},
```

### Which description gets shared?

With this example, webette uses the first available value in this order.

1. The entry’s `description.webt`.
2. The collection description.
3. `site.social.defaultDescription`, here “A year of growing seedlings”.
4. `site.description`.

To try an excerpt from the first text block before the default, add `"excerptFromFirstTextBlock": true` to `site.social`. If the model provides a sharing description in `entry.social.description` or, failing that, `collection.social.description`, it takes precedence over the entry description. A `site.social.descriptionTemplate` that produces text replaces the final result.

To check the result, look for `og:description` in the generated HTML.

To turn off the tags while keeping your settings, set `site.social.injectHead` to `false`. The call to `{{renderSocialHead}}` will no longer produce HTML.
