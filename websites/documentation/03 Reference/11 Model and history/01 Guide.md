# Model and history

After a build, open `_public/_model` in a file manager. This is a working copy of the site data. Use it to debug a page or compare two builds. Edit your source files to change the site. webette replaces the exported files on the next run.

## Find the page

- `site.json` describes the site and its collections.
- `entries/posts/first-light.json` describes one entry inside the collection `posts`.
- `root-entries/about.json` describes a page in the site folder.
- `indexes/root.json` and `indexes/collections/posts.json` hold custom index content when those folders exist.

Look for an entry's `route`, then follow its `blocks`. A block has a `type`, an ID and a path. Depending on the type you may also find `content.html`, `content.meta`, `content.data`, `content.variants` or nested `subBlocks`. A template can skip a block even when it exists in the model.

## Follow an edit

1. Build the site and open an entry’s JSON file. Note `createdAt`, `updatedAt` and `fingerprint`.
2. Run the same build again. Unchanged content keeps its dates.
3. Edit a sentence and rebuild. The fingerprint changes and `updatedAt` moves forward. The entry keeps its original `createdAt`.

webette reads the previous model before writing the new one. It looks up entries by their collection’s full route and their own slug. Moving an entry or changing its slug can start a new history. Keep a backup of the model when moving your build to another computer if those dates matter.

## Set a publication date

For an article with a known publication date, use the [Entry dates plugin](/features/tags-and-dates/). Its markers take priority while present. The ordinary dates remain in `historyDates` so removing the markers can restore them.

## Keep the model local

The export can contain paths, source content and configuration details. The local preview blocks access to `_model`. Leave it out when [publishing the site](/cookbook/publish-a-folder/). Choose a full build before publishing, especially if your last run was a preview or a structure-only scan.
