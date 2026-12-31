# Preview a draft and build the site

**Test**, **Build** and **Host** all start with the same folder. Use [the article about seedlings](/cookbook/write-a-first-post/#create-a-second-article) to see how they differ.

## Preview a draft

1. If the preview has stopped, start **Test**. Press **Folder**.
2. In `Articles/02 My other article`, [create an empty file](/concept/everything-is-a-folder/#check-the-file-name) named exactly `draft.webt`. Its presence marks the whole page as a draft.
3. Under **Website → Articles**, open **My other article**. By default, you can still read both articles in the preview.

Has the article disappeared? Check whether [the preview includes drafts](/reference/site-settings/#preview). You can also switch drafts off to read the site as a visitor would.

## Check the generated files

Press **Stop**, then **Build**. When the site is ready, choose **Open folder**. In `_public/articles`, you should see `my-article`. This build left out the `my-other-article` folder.

Remove `draft.webt` from the original folder when you want to include the page. Press **Build** again. The second folder appears with an `index.html` file, the page a browser will read. Everything is still on your computer.

## Which folder should I keep?

| Folder | What to do with it |
| --- | --- |
| `my-site` | Keep it and back it up. Edit your text and pictures here. |
| `my-site/_public` | Inspect the results of **Test** or **Build**. webette may replace this entire folder. |
| The copy made by **Host** | Upload its contents to your web host. You can make another copy from the originals. |

Another preview may put drafts back in `_public`. This folder also holds local data. Use [a copy prepared for hosting](/cookbook/publish-a-folder/#prepare-a-copy) to put the site online.
