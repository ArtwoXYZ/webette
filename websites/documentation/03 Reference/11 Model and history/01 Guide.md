# Data model and dates

| Model | Default location | Contents |
| --- | --- | --- |
| [Local](#find-entries-and-indexes) | `.webette/build/model/` | Sources, paths, settings and plugin data. Keep on your computer. |
| [Public](#the-public-model) | `/webette.json` | Listed page data when sharing is enabled. |
| [CLI export](/reference/command-line/#export-data) | `.webette/export/` | Local model with or without content. |

## Find entries and indexes

Paths under `.webette/build/model` use collection and entry [slugs](/reference/glossary/#slug).

| Data | JSON file |
| --- | --- |
| Configuration, plugins, collections and entry summaries | `site.json` |
| Collection entry | `entries/<collection>/<entry>.json` |
| Root entry | `root-entries/<entry>.json` |
| Site index | `indexes/root.json` |
| Collection index | `indexes/collections/<collection>.json` |

Fields added by a plugin may appear only in the individual entry file.

## Blocks

`blocks[]` · entry or index blocks in reading order.

| Local field | Value |
| --- | --- |
| `rawName`, `path` | Full file name and path relative to the site folder |
| `type` | `markdown`, `image`, `audio`, `video`… |
| `content.raw`, `content.ast`, `content.html` | Source text, Markdown syntax tree and HTML |
| `content.meta`, `content.variants` | Metadata and [image variants](/reference/media-settings/#choose-a-variant) |
| `content.data` | Structured data such as menu links |
| `subBlocks` | Blocks in a subfolder |
| `skipRender` | `true` excludes the block from the standard rendering loop |

## The public model

`site.publicModel: true` serves `/webette.json` in the preview and writes `_public/webette.json` on build. Plugins receive [`ctx.publicModel`](/reference/write-a-plugin/#ongeneratepages) even when [sharing](/reference/site-settings/#search-and-filters) is off.

| JSON path | Data |
| --- | --- |
| `site.title`, `site.lang` | Site title and language |
| `index` | Home page, if present |
| `rootEntries[]` | Root entries |
| `collections[]` | Name, slug, optional description and index data if available |
| `collections[].entries[]` | Entries in the collection |

Drafts, unlisted entries and unlisted collections are excluded even during **Test**. Tag pages and plugin-generated pages do not appear in `entries`.

### Public entry fields

| Field | Value |
| --- | --- |
| `name` | Display name, including any override from `name.webt` |
| `slug`, `route` | URL segment and page path |
| `tags[]` | Tag list |
| `description`, `createdAt`, `updatedAt` | Description and dates, when available |
| `blocks[]` | Media with `type`, `name`, `route` and optional `thumbnail` or `poster`. Folders contain `subBlocks`. |
| `passages[]` | Text selected by the theme, if any |

Indexes also expose `route`, `blocks` and optional `passages`.

## Choose text passages

`data-webette-text` selects the text of an HTML region for `passages`. `data-webette-ignore` excludes an element within that region.

```hbs
<div data-webette-text>
  {{#each blocks}}
    {{#if (eq type "markdown")}}{{{content.html}}}{{/if}}
  {{/each}}
</div>
```

Each `h2` to `h6` starts a passage. The first passage has an empty `id` and `heading`.

```md
## By bus

Bus 4 stops outside the park.
```

```json
{
  "id": "by-bus",
  "heading": "By bus",
  "text": "Bus 4 stops outside the park."
}
```

To [link a search result](/cookbook/search-articles/) to this passage, append `#by-bus` to `route`. Check the shared text if the theme includes another entry’s content in this region.

## Trace a change

Each build looks up the entry slug under the collection’s route in the previous model. A change to `fingerprint` updates `updatedAt`.

| Change | Effect on automatic dates |
| --- | --- |
| Text, `name.webt` or `description.webt` | Only `updatedAt` changes |
| Folder number | The path changes, so `updatedAt` changes. The URL stays the same. |
| `tag.webt` only | None |
| New slug or collection URL | New values for `createdAt` and `updatedAt` |
| Entry missing from the previous build, such as a draft | Both dates are set at the next build that includes the entry |

Only **Build** replaces the stored model. **Test** uses a temporary model. **Publish** sends the files from the last build.

## Move to another computer

Copy the sources and the entire hidden `.webette/build/model` folder before the first build. Use your [`logging.dirName`](/reference/tool-configuration/#logging) value in place of `.webette` if you changed it.

Older versions · The first build imports history from `_public/_model` and keeps the old model in `.webette/previous-model`.

## Keep a publication date

The [dates plugin](/features/tags-and-dates/#set-a-date) sets dates from source files. `historyDates` retains automatic dates.
