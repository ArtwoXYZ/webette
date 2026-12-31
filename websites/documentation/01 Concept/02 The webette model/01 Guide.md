# From a folder to HTML

Why does a link say “My entry” when the file is called `01 Text.md`? Leave [your first site preview](/developers/first-site/#browse-the-site) open on **My collection**. We’ll change one thing at a time.

## Read the folder structure

Open the two [layouts from the first lesson](/developers/first-site/#render-the-indexes-and-the-entry). The same folder contributes to two different views.

- At `/my-collection/`, `layout/index.hbs` loops through `entries`. It creates a link for each [entry](/reference/glossary/#entry) in the collection. The folder `01 My entry` gives the link its label, **My entry**.
- At `/my-collection/my-entry/`, `layout/entry.hbs` loops through `blocks`. The [block](/reference/glossary/#block) `01 Text.md` supplies the paragraph about seedlings.

The folder name determines the link text and address. The text block determines what you read when you follow the link.

## Rename the folder

Rename `My collection/01 My entry` to `My collection/01 My renamed entry`.

The **My collection** index refreshes. The link now reads **My renamed entry** and leads to `/my-collection/my-renamed-entry/`. The paragraph about seedlings hasn’t changed.

Return to the list and restore the name `01 My entry`. The link goes back to its original address. Follow it.

## Open the entry data

At each build, webette describes the site before it produces HTML. This description is the **[data model](/reference/glossary/#data-model)**. Open `_public/_model/entries/my-collection/my-entry.json` in your editor.

| Field | Value and purpose |
| --- | --- |
| `rawName` | `01 My entry`, the name on disk |
| `path` | `My collection/01 My entry`, where to find the folder within the site |
| `name` | `My entry`, the name without the number |
| `slug` | `my-entry`, the short identifier of the entry |
| `route` | `/my-collection/my-entry/`, the address to use in links |

The file `_public/_model/site.json` gives you [an overview of the site](/reference/model-and-history/#find-entries-and-indexes). Files under `entries` describe the entries in collections. Look under `indexes` for the home page blocks.

Keep `_model` on your computer because these files may reveal local paths.

## Follow a block

In `01 Text.md`, change `**three pots**` to `**four pots**`. Save and compare three places.

1. In the entry JSON, `blocks[0].content.raw` includes the asterisks you typed.
2. In `blocks[0].content.html`, the same words appear inside `<strong>` tags. webette converted the Markdown.
3. In `_public/my-collection/my-entry/index.html`, the HTML appears where the `{{#each blocks}}` loop sits in the [entry layout](/developers/first-site/#render-the-indexes-and-the-entry).

Change it back to “three pots”. An edit in `_public` would disappear on the next build. Always change the source file.

## Choose where to make a change

| What you want to change | Where to work |
| --- | --- |
| The link in the list | `layout/index.hbs` loops over `entries` and uses `route`. |
| The title while keeping the link | [name.webt](/features/names-and-descriptions/#change-the-title) supplies a value for `displayName`. |
| How a block looks | A [partial](/developers/templates/#create-a-partial) can be shared by layouts. |
| A value computed before rendering | A [plugin hook](/developers/plugin/#choose-a-hook) can add data to an entry. |

Stop the preview with **Ctrl+C** in the terminal. Next, [combine the two rendering loops](/developers/templates/#create-a-partial).
