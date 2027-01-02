# Troubleshoot a site

If the webette app reports several errors, open [Settings → Activity log](/reference/logging/#read-the-latest-operation). Find the most recent [preview](/reference/glossary/#preview) or build and start with its first error.

## The page has not changed

1. Check that the app button says **Stop**. Otherwise start **Test**.
2. Press **Website** to open this preview’s address. An old bookmark might point to another port.
3. Press **Folder** while Test is running. Open the file from that window. It should be inside the site and outside `_public`. Save a sentence you’ll recognize.
4. Still seeing the old page? [Check the first error in the log](/reference/logging/#read-the-latest-operation). webette serves the last successful preview while you fix the file.

## The port is busy

If the app reports that port 4173 is in use, press **Use a free port**, then **Website**. The next preview uses your usual setting.

To let webette choose every time, [set the port to 0](/reference/site-settings/#preview).

## A page I marked as a draft is online

Open the entry folder. Look for a file named exactly `draft.webt` alongside the blocks. Putting that file in the collection leaves its entries public. The `unlisted.webt` marker [removes the link from listings](/features/draft-ignore-and-unlisted/#share-a-page-by-address) and keeps the page accessible.

Press **Build** and check that the entry’s folder is gone from `_public`. If the page was already online, [publish the site again](/cookbook/publish-a-folder/#check-the-live-site) and check the old address. When uploading by hand, you may need to remove the old folder on your host.

## A page is missing from the menu

Start with the entry folder. It needs at least one block, such as a text file or photo.

- `draft.webt` in the entry leaves it out of the published site. Putting a single file in the collection does not mark its entries as drafts.
- `unlisted.webt` in the entry **or any collection above it** removes the link from listings. The page still opens at its address.

[Compare the three visibility files](/features/draft-ignore-and-unlisted/#choose-a-file).

If the entry belongs in the menu and neither file is hiding it, check whether the theme uses a [navigation plan](/reference/navigation-plans/#manual-list). Look for the entry in that plan.

## Several entries appear on one page

Check for a content file directly inside the collection, next to the entry folders. It can cause webette to read the whole collection as one entry.

To place some text above the list, create an `index` folder in the collection and move the text block into it. See the [example of a collection introduction](/features/navigation-and-indexes/#introduce-a-collection).

## A template is missing

Select the folder containing `webette.config.ts`. Check capitalization and file extensions.

With `root: "_templates"` and `layout: "layout/entry.hbs"` the full path is `_templates/layout/entry.hbs`. [Compare the five paths](/developers/first-site/#tell-webette-where-to-find-the-templates).

If the file exists, check the [template settings in the app](/reference/site-settings/#page-layout) too. They can override a configuration path.

## The plugin does nothing

Start with the **Build** log. Look for the plugin name and its first error. If you use a cartridge, you can send this message to its author.

Press **Build**, then open the [local model](/reference/model-and-history/#find-entries-and-indexes) to check what the plugin added.

1. Check the path in `plugins`. In `.webette/build/model/site.json`, look for the plugin’s ID (`pluginId`) in the `plugins` list.
2. If it’s missing, [check the README and the module](/reference/write-a-plugin/#load-a-plugin). The app may accept a ZIP even though the engine skips a plugin with an incomplete README.
3. If present, check [when the hook runs](/reference/write-a-plugin/#hook-order). In particular, `onBuilt` does not run during **Test**.

## A cartridge is rejected

Choose the original ZIP without extracting or repacking it inside an extra folder. If it’s your own ZIP, [check the format and limits](/reference/cartridge-format/#rejected-zip).

## My changes are missing from the live site

**Test** shows your latest edits. **Publish** sends the files from the last build. If you’ve edited anything since, press **Stop** to close the preview, then **Build** and [publish the site again](/cookbook/publish-a-folder/).

If webette asks you to rebuild a site you already built, check that you have the right site open. Adding, editing or removing a file directly in `_public` can also block the upload. Make your changes in the original blocks and rebuild.

## The published site lost its styles

Look for `<link rel="stylesheet">` in the page HTML. Open the address in its `href` attribute on the live site. For example, for `href="/assets/style.css"`, try `https://example.org/assets/style.css` with your own domain.

If the server responds with 404, check that `assets` sits beside `index.html` and the site sits at the root of the domain. [Check the files you uploaded](/cookbook/publish-a-folder/#upload-to-a-web-host).

Still stuck? [Prepare a minimal example to report the problem](/reference/logging/#report-a-problem).
