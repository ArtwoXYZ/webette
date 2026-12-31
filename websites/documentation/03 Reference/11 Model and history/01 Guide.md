# Data model and history

Each [build](/reference/glossary/#build) writes a description of the site in `_public/_model`. Use it to see what the engine read and what a plugin added.

Edit the site sources to change the result. The next build replaces the JSON.

## Find entries and indexes

After **Build** or the [`build` command](/reference/command-line/#build-the-site), open `_model` in the output folder. The preview server blocks access to this folder.

Consider a site with a collection called `My collection`, its entry `01 My entry` and a top-level entry called `My page`. The JSON file names use their [slugs](/reference/glossary/#slug).

| Under `_model` | Contents |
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
| [Exporting an entry without its text](/reference/command-line/#export-data) | `createdAt` stays the same. `updatedAt` changes when the text leaves the model and again when the next build reads it. |
| The entry slug or its collection’s address | webette sees a new entry and sets both dates to the time of the build. |

**Test** and **Build** both replace the local model. A draft included in **Test** already has a date. Run **Build** with `draft.webt` still in place and the new model omits that entry. It gets fresh dates when it next appears.

**Host** reads this model to prepare the public copy and leaves it intact.

These values cannot restore earlier text. Back up your sources separately.

## Move to another computer

A Git clone that excludes `_public` brings over the sources without the automatic dates. To keep the dates from the last model, do the following before the first **Test** or **Build** on the new machine.

1. Stop the preview on the old computer. Make a private copy of the **entire** `_public/_model` folder. `site.json` alone lacks the details of entries and blocks.
2. On the new computer, start with the same sources. Put that folder back inside `_public`. If the site [uses a different output folder](/reference/tool-configuration/), use that folder instead.
3. Run **Build**. Compare `createdAt` in `entries/my-collection/my-entry.json` with your backup.

When reporting a problem, share only the relevant fields. For example, `site.json` includes `rootDir`, the site path on your computer, and `content.raw` can reveal unpublished text.

## Preserve a publication date

To set a date in the sources, [use the dates plugin](/features/tags-and-dates/#set-a-date). While its files are present, `historyDates` keeps the automatic dates.

The model can include local paths, settings and original text. When publishing, [prepare a public copy](/cookbook/publish-a-folder/#prepare-a-copy) that leaves out `_model`.
