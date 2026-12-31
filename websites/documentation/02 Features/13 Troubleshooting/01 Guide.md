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

## A page is missing from the menu

Check that it contains a text file or an image. An empty folder isn’t enough. Look for `draft.webt` and `unlisted.webt` in that folder and its parents. [Compare visibility rules](/features/draft-ignore-and-unlisted/#choose-a-file).

Try the address of the page. If it opens, your theme may use a [manual list of links](/reference/navigation-plans/#manual-list). Add the link to it.

## Several entries appear on one page

Check for a content file directly inside the collection, next to the entry folders. It can cause webette to read the whole collection as one entry.

To place some text above the list, create an `index` folder in the collection and move the text block into it. See the [example of a collection introduction](/features/navigation-and-indexes/#introduce-a-collection).

## A template is missing

Select the folder containing `webette.config.ts`. Check capitalization and file extensions.

With `root: "_templates"` and `layout: "layout/entry.hbs"` the full path is `_templates/layout/entry.hbs`. [Compare the five paths](/developers/first-site/#tell-webette-where-to-find-the-templates).

If the file exists, check the [template settings in the app](/reference/site-settings/#page-layout) too. They can override a configuration path.

## The plugin does nothing

1. Check the path in `plugins`. After the build, look for the value of `pluginId` in the `plugins` array of `_public/_model/site.json`.
2. If it’s missing, [check the README and the module](/reference/write-a-plugin/#load-a-plugin). The app may accept a ZIP even though the engine skips a plugin with an incomplete README.
3. If present, check [when the hook runs](/reference/write-a-plugin/#hook-order). In particular, `onBuilt` does not run during **Test**.

## A cartridge is rejected

Choose the original ZIP without extracting or repacking it inside an extra folder. If it’s your own ZIP, [check the format and limits](/reference/cartridge-format/#rejected-zip).

## The published site lost its styles

Look for `<link rel="stylesheet">` in the page HTML. Open the address in its `href` attribute on the live site. For example, for `href="/assets/style.css"`, try `https://example.org/assets/style.css` with your own domain.

If the server responds with 404, check that `assets` sits beside `index.html` and the site sits at the root of the domain. [Check the files you uploaded](/cookbook/publish-a-folder/#upload-to-a-web-host).

Still stuck? [Prepare a minimal example to report the problem](/reference/logging/#report-a-problem).
