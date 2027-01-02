# Drafts and visibility

To leave a page out of the next build, add `draft.webt` to the entry folder. To keep it available by address, use `unlisted.webt`.

## Choose a file

| File in the entry | Page built | Effect |
| --- | --- | --- |
| Empty `draft.webt` | No | Entry appears in the preview when drafts are enabled |
| Empty `unlisted.webt` | Yes | Entry stays out of automatic lists, the sitemap and the public model |
| `ignore.webt` with a list of names | Yes | Named blocks are skipped in the usual display |

Remove the file to reverse its effect. For a live site, [build and publish again](/cookbook/publishing/). Check deletions on the server.

## Keep a draft

[Show drafts in the preview](/reference/site-settings/#preview) applies to **Test**. The theme can mark drafts with `entry.isDraft`. **Build** always leaves them out.

To keep a whole collection in draft, add `draft.webt` **to every entry**. One marker in the collection folder has no effect on its entries. Its `index` content can have its own marker.

## Share a page by address

An unlisted entry is still **public**. Anyone with the address can open the page. Links you wrote in text blocks still work.

In a collection, [`unlisted.webt`](/reference/webette-files/#unlisted-webt) also applies to nested collections and their entries. The index displays the access denied page.

## Leave out a block

Write one name per line in `ignore.webt`, including the number and extension. For instance, `02 Photo.jpg` skips this file. Remove the line to bring it back.

The engine can still copy a skipped media file. It can appear in the text or be [reused elsewhere](/features/reuse-a-block/). Keep private files outside your site folder.
