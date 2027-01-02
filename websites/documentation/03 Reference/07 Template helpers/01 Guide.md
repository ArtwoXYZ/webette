# webette helpers

[Fields and loops](/reference/handlebars/) · [Data by page](/reference/template-context/) · [Built-in Handlebars helpers](https://handlebarsjs.com/guide/builtin-helpers.html)

## Names and values

| Call | Result |
| --- | --- |
| `{{displayName entry}}` | Title from `name.webt` or name without the number |
| `{{displayName}}` | Same rule on the current object |
| `{{eq a b}}`, `{{neq a b}}` | Strict equality and inequality |
| `{{in "photo" entry.tags}}` | True if the array contains `"photo"` |
| `{{#with (first entries)}}{{name}}{{/with}}` | Name of the first entry |
| `{{#with (firstBlockOfType blocks "image")}}{{name}}{{/with}}` | Name of the first image at this level |

## Entries and collections

| Call | `this` |
| --- | --- |
| `{{#withEntry "/info/hours/"}}…{{/withEntry}}` | Matching entry. `@collection` refers to its collection |
| `{{#withCollection "info"}}…{{/withCollection}}` | Matching collection |

Both helpers take a slug, ID or address. The first match wins. Use the full address to disambiguate. No match renders an empty block.

```hbs
{{#withEntry "/info/hours/"}}
  <a href="{{route}}">{{displayName this}}</a>
  {{#if @collection}} · {{displayName @collection}}{{/if}}
{{/withEntry}}
```

`withEntry` and `withCollection` can also find unlisted entries.

### Menu links

`{{#menu}}…{{/menu}}` exposes links in `items` and applies the [menu visibility filters](/reference/navigation-plans/#automatic-menu).

## Text and HTML

| Call | Result |
| --- | --- |
| `{{upper entry.name}}`, `{{lower entry.name}}` | Uppercase, lowercase |
| `{{capitalize entry.name}}` | Uppercase first letter |
| `{{titleCase entry.name}}` | Uppercase first letter of each word |
| `{{truncate "Introduction" 5}}` | `Intro.` · Adds a period when text exceeds the limit |
| `{{match "N° 24" "([0-9]+)"}}` | `24` · First capture or full match. Optional third argument for regex flags. No match returns an empty string |
| `{{safe content.html}}` | Raw HTML |
| `{{nl2br content.raw}}` | Raw HTML with `<br>` at each line break |

Reserve `safe` and `nl2br` for trusted HTML. For plain text, use `{{content.raw}}` with CSS `white-space: pre-line` to preserve line breaks.

## Dates and calculations

```hbs
{{formatDate entry.createdAt dateStyle="long"}}
{{formatDate entry.updatedAt locale="en" timeStyle="short"}}
{{fromNow entry.updatedAt}}
```

| Argument | Values |
| --- | --- |
| `locale` | Site language by default |
| `dateStyle` | `short`, `medium` (default), `long`, `full` |
| `timeStyle` | Same values. Time hidden by default |

`fromNow` calculates relative time at build time. The text stays the same until the next build.

| Calculation | Result |
| --- | --- |
| `{{add 5 2}}`, `{{subtract 5 2}}` | `7`, `3` |
| `{{multiply 5 2}}`, `{{divide 5 2}}` | `10`, `2.5` |
| `{{percent 1 3 2}}` | `33.33` · The last number sets the decimal places |

Division by zero returns an empty string.

## Tags

| Call | Result |
| --- | --- |
| `(getSiteTags)` | Site tags |
| `(getCollectionTags collection)` | Collection tags |
| `{{slugifyTag this}}` | Current tag slug |
| `{{tagRoute this}}` | [Tag page address](/developers/tags-in-templates/#choose-where-tag-links-go) |
| `(collectAllEntries collections)` | Listed collection entries and root entries from `model.rootEntries` |
| `(filterByTag entries tags="photo")` | Entries with this tag |

`filterByTag` takes an array or comma-separated tags. `mode="or"` matches any tag and `mode="and"` requires all tags. The default is `"or"`.

```hbs
{{#each (filterByTag entries tags="seedlings,kitchen" mode="and")}}
  <a href="{{route}}">{{displayName this}}</a>
{{/each}}
```

Call `collectAllEntries` and `getSiteTags` in the page context before any loop. Lists may include drafts during **Test**.

## Images and assets

| Call | Result |
| --- | --- |
| `{{image this alt=name}}` | Element `<img>` |
| `{{imageSrc this variant="medium"}}` | Variant URL `medium` |
| `{{asset 'style.css'}}` | `/assets/style.css` when `templates.assets.publicBase` is `"/assets"`, otherwise the configured prefix and path |

`image` and `imageSrc` accept [`variant`](/reference/media-settings/#choose-a-variant). A missing or non-image block returns an empty string.

```hbs
{{#with (firstBlockOfType blocks "image")}}
  {{image this variant="medium" alt="Three pots by the window" figure=true caption="Planting day"}}
{{/with}}
```

| Options for `image` | Attributes |
| --- | --- |
| `<img>` | `alt`, `class`, `id`, `title`, `decoding`, `sizes`, `data-*` |
| Loading | `loading="lazy"` (default) or `loading="eager"` |
| `<figure>` | `figure=true`, `caption`, `figureClass` |

## HTML document

| In the wrapper | Result |
| --- | --- |
| `{{renderLayout layoutName}}` | Layout in the root context |
| `{{> (lookup . "layoutName")}}` | [Dynamic partial](/reference/handlebars/#select-the-partial-for-the-page) |
| `{{renderSocialHead}}` | Sharing tags in `<head>` when `site.social` is configured. `injectHead: false` turns them off |

### Sharing description

`og:description` uses the first available value.

1. `entry.social.description` then `collection.social.description`
2. `entry.description` then `collection.description`
3. First text block when `site.social.excerptFromFirstTextBlock` is `true`
4. `site.social.defaultDescription` then `site.description`

When `site.social.descriptionTemplate` produces text, it overrides the selected description.
