# Preview a draft and build the site

You want to publish the first [entry](/reference/glossary/#entry) and keep working on the second. webette can show both in the preview and keep only one in the site you publish.

## Preview a draft

Open `02 My other entry` in the collection. Create an empty file called `draft.webt`. Its presence marks the entire entry as a draft.

<figure class="example">
  <div class="files"><b>02 My other entry</b><span>01 Text.md</span><span>description.webt</span><span class="new">draft.webt</span></div>
  <div class="paper"><b>Test</b><span class="sample-link">My entry</span><span class="sample-link">My other entry</span></div>
  <figcaption>By default the preview includes drafts so you can read them as you work.</figcaption>
</figure>

With **Test** running, open **My collection** on the site. Both links are still there. If the second one is missing, check the [preview settings](/reference/site-settings/#preview).

> [!WARNING]
> With the name `draft.webt.txt`, the entry will be published. Make sure the file is called exactly `draft.webt`.

## Check the generated files

In the webette app, press **Stop**, then **Build**. Choose **Open folder**. You’re now looking at the files webette has just made.

Open `my-collection`. There’s only one entry folder, `my-entry`. The draft has been left out.

<figure class="example">
  <div class="files"><b>Your entries</b><span class="folder">01 My entry</span><span class="folder">02 My other entry</span></div>
  <div class="files"><b>After Build</b><span>index.html</span><span class="folder">my-entry</span></div>
  <figcaption>In the build, index.html holds the list and my-entry holds the first page. The second entry stays with your originals.</figcaption>
</figure>

Go back to the originals with **Folder**. Remove `draft.webt` from **My other entry** and press **Build** again. Both entry folders now appear in `my-collection`.

## Which folder should I keep?

Keep and back up **my-site**. This is your work, including the text, pictures and theme.

The `_public` folder holds the output of the last preview or build. If you edit the text there, the next build will overwrite your edits. Go back to the original block to make changes.

**Host** prepares the files for your web host. You can make a copy on your computer first. So far, everything has stayed on your computer.
