# Create a cartridge

A cartridge gives someone **an editable site**. It contains the text, the theme and the plugins that the theme needs. To let people read the site online, use a [copy prepared for hosting](/cookbook/publish-a-folder/#prepare-a-copy).

## Prepare the folder

Start with `my-site` and its [reading time plugin](/developers/plugin/#test-the-plugin). You can also [download the finished cartridge](/assets/downloads/my-site-plugin.zip) to compare files. Run the commands from the [webette repository](/developers/first-site/#install-the-engine) next to `my-site`.

Work on a copy containing only the files you want to share. A draft, a private note or an unlisted picture can end up in the ZIP. Remove personal settings in `webette.settings.json` from this copy too.

Leave your theme and plugin where they are. Add the following files.

```text
my-site/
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

Create `_starter`. Save [the sample label](/assets/downloads/label-en.png) in this folder as `label.png`. For your own label, take a screenshot of your site, ideally 880 × 580 pixels.

The **manifest** describes what the console will display. `name` names the cartridge and `title` names the site. `format: 2` allows plugins. For each identifier in `plugins` the console expects a file at `_plugins/id/id.js`.

**`_starter/manifest.json`**

```json
{
  "format": 2,
  "id": "my-site",
  "name": "My site with a plugin",
  "description": "An article site with a reading time estimate.",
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

Use [format 1](/reference/cartridge-format/#choose-a-format) for a cartridge without plugins. For your own manifest, adjust the ID, author, titles and licenses to match the files you share.

## Guide the first edit

The README is visible in the extracted folder. For this exercise, also copy `LICENSE` and `NOTICE` from the webette repository into `my-site`, renaming them `LICENSE.txt` and `NOTICE.txt`.

**`README.md`**

```md
# My site

Open this folder in webette. Press **Test**, then **Website**.
Edit the text in `Articles/01 My article/01 Text.md`.

Code under Apache-2.0. Example and label by webette
under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
[Manual](https://doc.webette.org/)
```

The console displays each page in `_guide` under **Settings → Site guide**. The first heading names the page. Write the rest in plain text. The guide stays in the project when you publish your site.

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

For a cartridge, the console compares `webette.config.ts` against a standard file derived from the manifest. Even indentation matters. This command prints the required file without changing anything.

```sh
bun run scripts/pack-cartridge.ts ../my-site --config
```

If you used [the plugin configuration](/developers/plugin/#enable-the-plugin), it already matches. Otherwise, compare the two files before editing. If your site relies on options outside the [standard configuration](/reference/cartridge-format/#site-configuration), keep your original site folder intact. Try your changes on the copy.

## Create the ZIP

```sh
bun run scripts/pack-cartridge.ts ../my-site ../my-site.zip
```

The script checks your configuration and each [plugin README header](/developers/plugin/#describe-the-plugin). It then tests the ZIP with the console’s cartridge reader without running any plugins. If the cartridge passes, the script writes `my-site.zip` beside `my-site`. If the file exists, choose another name for the ZIP. [Diagnose a rejected cartridge](/reference/cartridge-format/#rejected-zip).

## Test it as a recipient

1. In Webette Nightly choose **Folder → Insert a cartridge…**. Select your ZIP and press **Insert**.
2. Check that the list includes `reading-time`. Plugins run on your computer. If you know and trust all the code in the cartridge, choose **Trust cartridge**. Otherwise choose **Eject**.
3. Name the folder `my-site-copy` and press **Choose location…**. Open **Settings → Site guide** and follow the instructions for the first edit.
4. Under **Test → Website → Articles → My article**, check that the reading time appears. Also check that the welcome message in `my-site` stayed the same.

![The confirmation screen lists the reading-time plugin and offers Eject and Trust cartridge.](block: 02 Trust.jpg)

You now have two independent projects. Share the ZIP you checked to distribute the cartridge. To share the plugin alone, [package its folder separately](/reference/write-a-plugin/#distribute-a-plugin).
