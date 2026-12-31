# Keep a draft or remove a link

In [My site](/concept/start/#open-the-sample-cartridge), open `My collection/01 My entry`. Put one of the files below next to `01 Text.md`. To undo the change, remove the file.

## Choose a file

| Goal | File to create | Result of Build |
| --- | --- | --- |
| Finish writing later | Empty `draft.webt` | The page is left out. |
| Share a direct link quietly | Empty `unlisted.webt` | The page is public, but absent from automatic lists. |
| Leave a photo out of the usual page flow | `ignore.webt` with the photo’s file name | The block is left out of the usual display. |

> [!WARNING]
> Anyone with the address can open an unlisted entry. An ignored media file may still be copied. Keep private files outside your site folder.

## Keep a draft

With `draft.webt`, you can still read the [entry](/reference/glossary/#entry) in **Test** when [drafts are included](/reference/site-settings/#preview). **Build** leaves out the entry. From the CLI, `serve --no-include-drafts` also hides it during preview.

Avoid links from public pages to drafts. When the entry is ready, remove `draft.webt` and [check the generated files](/concept/build-and-test/#check-the-generated-files).

## Share a page by address

Copy the entry URL before adding `unlisted.webt`. Go back to **My collection**.

The link is gone, but `/my-collection/my-entry/` still works.

Tag lists and the sitemap omit the page too. Links you wrote by hand stay in place.

If you put `unlisted.webt` in `My collection` itself, the entire collection disappears from automatic lists. The [index](/reference/glossary/#index) says the list is unavailable. Direct links to individual entries still work.

## Leave out a block

In `ignore.webt`, write one file name per line including its number and extension. Lines starting with `#` are comments.

```text
# Photos to sort
02 Photo.jpg
03 Another photo.jpg
```

The `*` character is literal. If an image still appears, check whether you [placed it inside Markdown](/features/images/#place-the-photo-in-the-text) or [reused it elsewhere](/features/reuse-a-block/).
