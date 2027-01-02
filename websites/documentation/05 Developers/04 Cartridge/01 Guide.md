# Create a cartridge

A **[cartridge](/reference/glossary/#cartridge)** is a ZIP file containing a website that’s ready to edit. Everyone who inserts it in the webette console gets their own copy of the site.

You’ll make one with the text and theme from **My site** and the [reading time plugin](/developers/plugin/#test-the-plugin) from the previous lesson. You’ll also write a short guide to changing the welcome message.

## Prepare the folder

Create a folder outside `my-site` for the files you want to share. We’ll call it `my-site-share` in this example.

In `my-site`, select the folders `index`, `My collection`, `_templates` and `_plugins` along with the file `webette.config.ts`. Copy them into `my-site-share`.

<figure class="example">
  <div class="files"><b>my-site</b><span class="folder">index</span><span class="folder">My collection</span><span class="folder">_templates</span><span class="folder">_plugins</span><span>webette.config.ts</span><span class="folder">_public</span><span class="folder">.webette</span></div>
  <div class="files"><b>my-site-share</b><span class="folder new">index</span><span class="folder new">My collection</span><span class="folder new">_templates</span><span class="folder new">_plugins</span><span class="new">webette.config.ts</span></div>
  <figcaption>webette can recreate the pages in <code>_public</code> and the working files in <code>.webette</code> on the other computer.</figcaption>
</figure>

> [!WARNING]
> A cartridge includes files that visitors to your website never see. If you added any drafts or personal photos, remove them from `my-site-share` before you continue.

Make the following changes in `my-site-share`. Keep `webette.config.ts` as it is. It already tells webette where to find the theme and plugin.

## Describe the cartridge

The console uses two files in `_starter` to introduce your cartridge. One provides the picture for the label. The other describes the cartridge.

1. In `my-site-share`, create a folder called `_starter`.
2. <a href="/assets/downloads/label-plugin-en.png" download="label.png">Download the label image</a> and put `label.png` in `_starter`.
3. Next to `label.png`, create the cartridge **[manifest](/reference/glossary/#manifest)**. Name it `manifest.json` and copy the following text into it.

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

| In the manifest | In webette |
| --- | --- |
| `name` | **My site with a plugin** appears on the label. |
| `id` | The console suggests `my-site` for the new folder. You can change this name. |
| `title` | The home page keeps its title, **My site**. |

We’ve used [format 2](/reference/cartridge-format/#choose-a-format) because **My site** has a plugin. In `webette.config.ts`, you gave the path to `reading-time.js`. In the manifest, give just the plugin ID, `reading-time`.

## Guide the first edit

Every cartridge needs a `README.md` that explains how to use the site. Leave the [plugin README](/developers/plugin/#describe-the-plugin) you already wrote in `_plugins/reading-time`.

In `my-site-share`, create a **new** `README.md` next to `webette.config.ts`.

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

To include the licenses for this example, download <a href="/assets/downloads/LICENSE.txt" download="LICENSE.txt">LICENSE.txt</a> and <a href="/assets/downloads/NOTICE.txt" download="NOTICE.txt">NOTICE.txt</a>. Put both files next to `README.md`.

You can also offer a [site guide](/reference/cartridge-format/#site-guide) in the console. The first page will explain how to change the welcome message.

In `my-site-share`, create a folder called `_guide` with a subfolder called `en` for pages in English. Create `01 Welcome.md` in `en`.

**`_guide/en/01 Welcome.md`**

```md
# Change the welcome message

Start Test and open Website.
Press Folder. Open index, then 01 Welcome.md.
Replace the first sentence and save.
Check your new sentence in the browser.
```

<figure class="locations">
  <div><span class="folder">index</span><span>01 Welcome.md</span><em>The welcome message visitors read on your site</em></div>
  <div><span class="folder">_guide</span><span class="folder">en</span><span>01 Welcome.md</span><em>Instructions for editing it, under Settings → Site guide</em></div>
</figure>

## Create the ZIP

<details>
  <summary>Check the locations of all 18 files in this example</summary>

```text
my-site-share/
├── index/
│   └── 01 Welcome.md
├── My collection/
│   └── 01 My entry/
│       └── 01 Text.md
├── _templates/
│   ├── assets/
│   │   └── style.css
│   ├── layout/
│   │   ├── entry.hbs
│   │   ├── index.hbs
│   │   ├── not-found.hbs
│   │   └── access-forbidden.hbs
│   ├── partial/
│   │   └── blocks.hbs
│   └── wrapper/
│       └── wrapper.hbs
├── _plugins/
│   └── reading-time/
│       ├── README.md
│       └── reading-time.js
├── webette.config.ts
├── _starter/
│   ├── label.png
│   └── manifest.json
├── README.md
├── LICENSE.txt
├── NOTICE.txt
└── _guide/
    └── en/
        └── 01 Welcome.md
```

</details>

Go back to the terminal in the [`webette` folder](/developers/first-site/#install-the-engine). Replace the two paths in quotes in the command below.

- The first path points to the `my-site-share` folder you just prepared.
- The second tells webette where to create `my-site-share.zip`. Choose a new filename outside that folder.

```sh
bun run scripts/pack-cartridge.ts "/path/to/my-site-share" "/path/to/my-site-share.zip"
```

webette checks the site configuration, theme and plugin files. If something goes wrong, the terminal shows [why webette couldn’t create the ZIP](/reference/cartridge-format/#rejected-zip).

If everything works, you’ll see **My site with a plugin**, then `18 files` and the path to the ZIP. Open it to check what you’ll send. You should see `webette.config.ts` right away.

## Try the cartridge

To try your cartridge, you’ll need [Webette Nightly](/features/console/#install-webette-nightly). In the console, choose **Folder → Insert a cartridge…** and select the ZIP you just created.

The label shows **My entry** and the name **My site with a plugin**. Press **Insert**. The console shows which plugin will run on your computer.

![The cartridge is called My site with a plugin. The console lists reading-time under Included plugins.](block: 02 Trust.jpg)

You wrote `reading-time` in the previous lesson, so choose **Trust cartridge** for this ZIP. If you receive a cartridge from an unknown source, choose **Eject**.

Change the suggested folder name to `my-site-copy`. Press **Choose location…** and choose where to create the new site.

1. Open **Settings → Site guide**. Choose **Change the welcome message** to read the instructions you just wrote.
2. Follow them to replace “Welcome to my site.” with “Welcome to my copy.” Check that the new sentence appears in your browser.
3. Open **My collection**, then **My entry**. Look for **1 min read** under the title to check that the plugin works.

Now open `index/01 Welcome.md` in your original `my-site` folder. It still says “Welcome to my site.”

<details>
  <summary>Check the draft labels too</summary>

In `my-site-copy`, add an empty `draft.webt` file to `My collection/01 My entry`. With **Test** running, look for **Draft** in the list of entries and at the top of **My entry**. Remove the file and check that both labels disappear.

</details>

Your cartridge is ready! You can send `my-site-share.zip` to someone or [download the manual’s cartridge (ZIP)](/assets/downloads/my-site-plugin.zip) to compare it with yours.
