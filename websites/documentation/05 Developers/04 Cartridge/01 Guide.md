# Create a cartridge

You’ll put the text of **My site**, the theme and the [reading time plugin](/developers/plugin/#test-the-plugin) you just wrote into a single ZIP file. This will be your first **[cartridge](/reference/glossary/#cartridge)**.

Anyone who inserts the cartridge in the webette console gets their own copy of the site. They can edit the entries, blocks and theme.

## Prepare the folder

Duplicate your site folder so you can prepare the cartridge without changing the original. We’ll call the copy **`my-site-share`** in this example.

<figure class="walk">
  <ol>
    <li><b>my-site</b>Your work<small>Keep this original</small></li>
    <li><b>my-site-share</b>The copy you prepare<small>Source for the ZIP</small></li>
    <li><b>my-site-copy</b>The recipient’s site<small>Created in the final test</small></li>
  </ol>
</figure>

> [!WARNING]
> The recipient will get **even your drafts**. In `my-site-share`, remove private entries with all their blocks, along with notes and photos you want to keep to yourself. Marking an entry as a draft leaves all its files in the ZIP.

If you customized the site in the app, check [which settings to share](/reference/site-settings/#where-are-my-choices-saved). Remove `webette.settings.json` from the copy. Keep the theme and plugin in place.

Add the following files to `my-site-share`. Make all further edits in this copy. Run both commands from the [`webette` repository](/developers/first-site/#install-the-engine).

```text
my-site-share/
├── _starter/
│   ├── manifest.json
│   └── label.png
├── _guide/
│   └── en/
│       └── 01 Welcome.md
├── README.md
├── LICENSE.txt
└── NOTICE.txt
```

## Describe the cartridge

Create `_starter`. Save [the sample label](/assets/downloads/label-plugin-en.png) in this folder as `label.png`. For your own label, take a screenshot of your site, ideally 880 × 580 pixels.

The **[manifest](/reference/glossary/#manifest)** describes the cartridge. The app displays `name` on the label. The site keeps its own `title`.

This site uses the `reading-time` plugin, so choose format 2 and list its ID under `plugins`.

**`_starter/manifest.json`**

```json
{
  "format": 2,
  "id": "my-site",
  "name": "My site with a plugin",
  "description": "Each entry displays its reading time below the title.",
  "author": "webette",
  "license": "Apache-2.0 + CC BY 4.0",
  "webette": "2026.10.0",
  "label": "_starter/label.png",
  "preview": "_starter/label.png",
  "title": "My site",
  "lang": "en",
  "plugins": [
    "reading-time"
  ]
}
```

`webette` is the **minimum engine version** you’ve verified the cartridge with. Run `bun run packages/engine/src/cli.ts --version` to see the version in the repository. Copy the three numbers without the `v`. **Webette Nightly** has a separate four-part version for the app.

For a site with just the text, pictures and theme from the templates lesson, use [format 1](/reference/cartridge-format/#choose-a-format). This format also accepts [browser scripts](/reference/cartridge-format/#share-a-site-without-plugins) in the theme’s assets folder. Adjust the ID, author, titles and licenses to match the files you share.

## Guide the first edit

The README is visible in the extracted folder. For this exercise, also copy `LICENSE` and `NOTICE` from the webette repository into `my-site-share`, renaming them `LICENSE.txt` and `NOTICE.txt`.

Append the address of the referenced `LICENSING.md` file to `NOTICE.txt` so recipients can look up the licenses without a copy of the repository.

```text
https://tangled.org/artwo.xyz/webette/blob/main/LICENSING.md
```

**`README.md`**

```md
# My site

Open this folder in webette. Press **Test**, then **Website**.
The entry has a text block called `01 Text.md`.
Open `My collection/01 My entry/01 Text.md` and edit the text.
`My collection` and `My entry` are example names.
Change them by renaming the folders.

Code under Apache-2.0. Example and label by webette
under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
[Manual](https://doc.webette.org/)
```

The app displays each page in `_guide` under **Settings → Site guide**. The first heading names the page. Write the rest in plain text. The guide stays in the project when you publish your site.

**`_guide/en/01 Welcome.md`**

```md
# Change the welcome message

Start Test and open Website.
Press Folder. Open index, then 01 Welcome.md.
Replace the first sentence and save.
Check your new sentence in the browser.
```

You can add [another page or a translation](/reference/cartridge-format/#site-guide).

## Check the configuration

If you followed the [plugin lesson](/developers/plugin/#enable-the-plugin), your `webette.config.ts` is ready. Check these three things before sharing another site.

1. After `export default`, write a JSON object with double quotes around keys and strings. The app can then read the settings without executing the file.
2. Match `site.title` and `site.lang` to the manifest. List the plugins in the same order. Here the configuration path `_plugins/reading-time/reading-time.js` corresponds to the ID `reading-time` in the manifest.
3. Check your theme files. With `"root": "_templates"` and `"layout": "layout/entry.hbs"`, the ZIP must include `_templates/layout/entry.hbs`.

To print a sample configuration based on your manifest, replace `/path/to/my-site-share` with the path to the copy. This command leaves your files untouched.

```sh
bun run scripts/pack-cartridge.ts "/path/to/my-site-share" --config
```

You can choose [your own template names, image sizes and plugin settings](/reference/cartridge-format/#site-configuration).

## Create the ZIP

Give the path to the copy first, then the path to the ZIP you want to create. Choose a new file name outside the folder you’re packing.

```sh
bun run scripts/pack-cartridge.ts "/path/to/my-site-share" "/path/to/my-site-share.zip"
```

The script checks your configuration and each [plugin README header](/developers/plugin/#describe-the-plugin). It then tests the ZIP with the app’s cartridge reader without running any plugins.

The script skips `_public` folders, names starting with a dot and names ending in `.log`. It rejects `webette.settings.json` at the top level. If you chose a different output folder, remove it from the copy yourself.

**Before sharing the ZIP**, open it and inspect its contents. Look for `_templates`, `_plugins/reading-time` and the blocks to edit. Check the files the theme never displays too.

[Diagnose a rejected cartridge](/reference/cartridge-format/#rejected-zip).

## Test it as a recipient

For this last test you’ll use the desktop app. If you’ve only used the terminal so far, [install Webette Nightly](/features/console/#install-webette-nightly) and open it.

1. In Webette Nightly choose **Folder → Insert a cartridge…**. Select `my-site-share.zip` and press **Insert**.
2. Check that the list includes `reading-time`. Plugins run on your computer. If you know and trust all the code in the cartridge, choose **Trust cartridge**. Otherwise choose **Eject**.
3. Name the folder `my-site-copy` and press **Choose location…**. Open **Settings → Site guide** and follow the instructions for the first edit.
4. Under **Test → Website → My collection → My entry**, check that the reading time appears. Also check that the welcome message in `my-site` stayed the same.
5. In the copy, create an empty `draft.webt` in `My collection/01 My entry`. Check that **Draft** appears in the list and at the top of the entry page. Remove the file and check that both labels disappear.

![The confirmation screen lists the reading-time plugin and offers Eject and Trust cartridge.](block: 02 Trust.jpg)

Share the ZIP you checked to distribute the cartridge. To share the plugin alone, [package its folder separately](/reference/write-a-plugin/#distribute-a-plugin).
