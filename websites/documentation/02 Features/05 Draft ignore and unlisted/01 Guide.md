# Drafts and visibility

You’ve written an [entry](/reference/glossary/#entry). Is the page ready to publish? Should it appear in the collection listing? Should readers see all the photos?

## Choose a file

`draft.webt` and `unlisted.webt` affect the whole entry. With `ignore.webt`, you can leave out a single block.

| What you want | In the entry folder |
| --- | --- |
| Save the page for later | Create an empty `draft.webt` file. |
| Publish the page without listing it | Create an empty `unlisted.webt` file. |
| Hide the photo block but keep using the image elsewhere | List the file in [`ignore.webt`](#leave-out-a-block). An image embedded in text can still appear. |

> [!WARNING]
> To keep every entry in a collection in draft, put `draft.webt` **in each entry**. A single file at the top of the collection leaves its entries public. The collection index can also have content of its own.

## Keep a draft

With `draft.webt`, you can still open the entry in the preview when [drafts are included](/reference/site-settings/#preview). When you press **Build**, webette leaves out the entry. Even with the address, a visitor won’t be able to open its page in the new version of the site.

The **My site** cartridge shows **Draft** in the list and at the top of the page. [The theme chooses how to label drafts](/developers/templates/#share-the-partial-between-layouts). `draft.webt` works even if your theme has no label.

When the entry is ready, remove `draft.webt`. Press **Build**, then [publish the site again](/cookbook/publish-a-folder/).

> [!WARNING]
> If an earlier version of this entry is already online, marking your local copy as a draft leaves the old page on the server. Check which files will be removed when you next publish.

## Share a page by address

In this example, both entries are published. You want to keep the second page online and remove its link from the list.

<figure class="example assembly">
  <label><input type="checkbox"> Add unlisted.webt to “My other entry”</label>
  <div class="paper"><b>My collection</b><span class="sample-link">My entry</span><span class="sample-link listed">My other entry</span></div>
  <div class="paper"><b>My other entry</b><span>My seedlings have their first leaves.</span></div>
  <figcaption aria-live="polite"><span class="listed">The list shows both entries.</span><span class="extra">The second link has disappeared.</span> You can still open “My other entry” either way.</figcaption>
</figure>

Try this with an entry that’s already public. Open it in the preview and copy its address. Add an empty `unlisted.webt` file to the entry folder. The link disappears from the list.

Paste the address into your browser. The page still opens. If you’ve turned on [sharing for search and filters](/reference/site-settings/#search-and-filters), the entry also disappears from `webette.json`.

To share the page, build and publish your site. Send your readers the page’s address on the live site. To restore the link in the listing, remove `unlisted.webt`, then build and publish again.

> [!WARNING]
> This page is public. Anyone with the address can pass it on. Links you wrote in the text still work too.

[What happens if I put this file in a whole collection?](/reference/webette-files/#unlisted-webt)

## Leave out a block

Your entry contains `01 Text.md` and `02 Photo.jpg`. To show just the text on the page, create `ignore.webt` next to those two files. Write the full name of the photo in it.

```text
02 Photo.jpg
```

To leave out several blocks, put one file name on each line. To show the photo again, remove its line.

If the photo is [embedded in the text](/features/images/#place-the-photo-in-the-text), it can still appear there. webette may also copy the photo to the site. Keep private files outside your site folder.

[How webette reads the list in ignore.webt](/reference/webette-files/#ignore-webt).
