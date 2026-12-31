# Preview a draft and build the site

**Test** lets you preview a draft [entry](/reference/glossary/#entry). **Build** leaves it out of the site visitors will see. With **Host**, you can prepare a copy to upload.

## Preview a draft

1. Reopen [the collection with two entries](/cookbook/write-a-first-post/#create-a-second-entry). Start **Test**, then press **Folder**.
2. Create an empty file named `draft.webt` in `My collection/02 My other entry`. It marks the entire entry as a draft, including all its blocks.
3. Under **Website → My collection**, open **My other entry**. By default, the preview shows both entries. If one is missing, check that [the preview includes drafts](/reference/site-settings/#preview).

> [!WARNING]
> With `draft.webt.txt`, the entry can still go live. [Check the full file name](/concept/everything-is-a-folder/#check-the-file-name) and remove the final `.txt` so it reads `draft.webt`.

## Check the generated files

Press **Stop**, then **Build**. When the site is ready, choose **Open folder**.

In `_public/my-collection`, you should see `my-entry`. The `my-other-entry` folder should be absent.

If you still see it, check that `draft.webt` sits next to `01 Text.md` in the entry folder.

When the entry is ready, remove `draft.webt` from its folder. Press **Build** again.

The second folder appears with an `index.html` file, the page a browser will read. Everything is still on your computer.

## Which folder should I keep?

| Folder | What to do with it |
| --- | --- |
| `my-site` | Keep it and back it up. Edit your text and pictures here. |
| `my-site/_public` | Inspect the results of **Test** or **Build**. webette may replace this entire folder. |
| The copy made by **Host** | Upload its contents to your web host. You can make another copy from the originals. |

Another preview may put drafts back in `_public`. This folder also holds local data. Use [a copy prepared for hosting](/cookbook/publish-a-folder/#prepare-a-copy) to put the site online.
