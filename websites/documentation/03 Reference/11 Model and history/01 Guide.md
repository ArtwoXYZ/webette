# Data model and history

To create your pages, webette gathers collections, entries, indexes and their blocks into a **[data model](/reference/glossary/#data-model)**. A plugin can add information such as the reading time for each entry.

After **Build**, you can inspect the model webette used to create the site in `.webette/build/model`. Keep this folder on your computer. It includes your original text, file paths and plugin settings.

For search and filters, webette also provides a [public model](#the-public-model). Your theme can share this version with visitors.

## Find entries and indexes

Open `.webette` inside `my-site`, then `build` and `model`. If you can’t see `.webette`, turn on hidden files in your file manager.

Consider a site with a collection called `My collection`, its entry `01 My entry` and a top-level entry called `My page`. The JSON file names use their [slugs](/reference/glossary/#slug).

| Under `.webette/build/model` | Contents |
| --- | --- |
| `site.json` | Overview, configuration, structure, collections, [entry](/reference/glossary/#entry) summaries and loaded plugins. |
| `entries/my-collection/my-entry.json` | Details for `My collection/01 My entry`. |
| `indexes/root.json` | Introduction written in `index`. |
| `root-entries/my-page.json` | Details of the top-level entry `My page`. |
| `indexes/collections/my-collection.json` | Present after you [add an introduction](/features/navigation-and-indexes/#introduce-a-collection) in `My collection/index`. |

Open `my-entry.json`. Its `route` is `/my-collection/my-entry/`.

With [a plugin that calculates reading time](/developers/plugin/#choose-a-hook), `readingMinutes` appears at the same level as `route`. A value can be available in the detailed file without appearing in the `site.json` summary.

## Blocks

`blocks` lists the files in an entry in reading order. In the first block of the entry, `rawName` is `01 Text.md`, `type` is `markdown` and `path` gives the path from the site folder.

| Field | Possible contents |
| --- | --- |
| `content.raw`, `content.ast`, `content.html` | Source text, Markdown tree and HTML ready for the template. |
| `content.meta`, `content.variants` | Metadata and [image variants](/reference/media-settings/#choose-a-variant). |
| `content.data` | Structured data such as the [items in a menu](/reference/navigation-plans/#manual-list). |
| `subBlocks` | Blocks inside a subfolder. |
| `skipRender` | Block excluded from the usual rendering loop. |

If content appears in JSON but is missing on the page, check the [layout context](/reference/template-context/#entry) and the conditions in the partial. If the file is absent from JSON, check its location and extension.

## The public model

In the **Portfolio** cartridge, you can find a project by its title, a tag or the name of a video. The browser uses one file for all three searches, `webette.json`.

To create this file for your site, [enable sharing in the console](/reference/site-settings/#search-and-filters) or set [`site.publicModel`](/reference/site-configuration/#site-and-collections) to `true`. During **Test**, open `/webette.json` at the preview address. After **Build**, you’ll find it in `_public`.

| In `webette.json` | Contents |
| --- | --- |
| `site` | The title and language of the site. |
| `index` | The address, media and selected passages of the home page, if the site has one. |
| `rootEntries` | Entries outside a collection, such as **My page**. |
| `collections` | Each collection’s name, slug, optional description, index data where available and list of `entries`. |

In an entry, `name` gives the display title, `slug` the name used in the address and `route` the address of the page. You’ll also find `tags` and, when available, a summary (`description`) and dates (`createdAt`, `updatedAt`).

- `blocks` lists image, audio and video blocks with their type, name and address. An image can have a `thumbnail` and a video can have a `poster`. Look in `subBlocks` for media grouped in a folder.
- `passages` contains text selected by the theme. To link to a heading, append `#` and its `id` to the page address.

The model leaves out drafts, unlisted entries and unlisted collections, even during **Test**. Anyone with the address of an [unlisted page](/features/draft-ignore-and-unlisted/#share-a-page-by-address) can still read it. Tag pages and pages created by plugins don’t count as additional entries.

Plugins can use [`ctx.publicModel`](/reference/write-a-plugin/#ongeneratepages) even when sharing is off. You can offer an RSS feed without putting `webette.json` online.

## Choose text passages

In the [manual’s theme](/developers/templates/#share-the-partial-between-layouts), open `_templates/layout/entry.hbs`. Replace the line `{{> blocks}}` with this one.

```hbs
<div data-webette-text>{{> blocks}}</div>
```

This tells webette which part of the page to read. Once **My other entry** is out of draft, find it in `webette.json`. Its heading **The first leaves** starts a passage with three fields.

```json
{
  "id": "the-first-leaves",
  "heading": "The first leaves",
  "text": "Three seeds have sprouted in an egg carton."
}
```

webette takes plain text from the rendered HTML. Headings at levels 2 to 6 start a new passage. Text before the first heading has an empty `id` and `heading`.

To leave out an element within the selected region, add `data-webette-ignore` to it. It stays on the page. Read through the file before publishing, especially if your theme brings in text from another entry.

[Add a search field to the theme](/cookbook/search-articles/)

## Trace a change

1. Note the `createdAt`, `updatedAt` and `fingerprint` values in the entry JSON.
2. Build again without changing the sources. The values should stay the same.
3. Change a sentence in `01 Text.md`, save and rebuild. The `fingerprint` and `updatedAt` change. The original `createdAt` stays the same.

To find an entry again, webette looks for its slug under its collection’s address in the previous model.

| What changes | Effect on the entry’s automatic dates |
| --- | --- |
| The text, `name.webt` or `description.webt` | `updatedAt` changes. |
| The folder number alone | The address stays the same. The path changed, so `updatedAt` changes. |
| Only `tag.webt` | The tags are up to date. Both dates stay the same. |
| [Exporting without content](/reference/command-line/#export-data) | The export goes into `.webette/export` and leaves the dates of the last build intact. |
| The entry slug or its collection’s address | webette sees a new entry and sets both dates to the time of the build. |

**Test** uses a temporary model in `.webette/preview-…/model`. **Stop** removes it along with the preview. Previewing a draft leaves its creation date open.

**Build** saves the model that will provide the dates for the next build. If you put an entry back into draft and build again, it drops out of the model. The next build to include it will give it new dates.

**Publish** sends the files from the last build. It leaves the dates intact.

## Move to another computer

To preserve automatic dates, back up the site folder **including hidden files**. If you get your sources from Git, the repository often leaves out `.webette`.

1. Stop the preview on the old computer. Make a private copy of the entire `.webette/build/model` folder. The details of each entry are stored separately from `site.json`.
2. On the new computer, put that folder back in the same place before the first build. If you changed [`logging.dirName`](/reference/tool-configuration/), use that name in place of `.webette`.
3. Press **Build**. Compare `createdAt` in `entries/my-collection/my-entry.json` with your backup.

Upgrading from an earlier version of webette? Leave `_public/_model` in place and press **Build**. webette reads the history, saves the old model in `.webette/previous-model` and writes the new one to `.webette/build/model`.

## Preserve a publication date

To set a date in the sources, [use the dates plugin](/features/tags-and-dates/#set-a-date). While its files are present, `historyDates` keeps the automatic dates.
