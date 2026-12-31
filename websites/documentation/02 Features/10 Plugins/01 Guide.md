# Add a plugin

A **[plugin](/reference/glossary/#plugin)** is a JavaScript module webette calls during the [build](/reference/glossary/#build). It can set an entry date before sorting the entries or write an RSS feed.

It runs on your computer and can access your files. Read its code and README before enabling it.

A [complete cartridge](/concept/learn-more/#choose-a-cartridge) already includes its plugins. When working on an existing site, install just the ones you need.

## Install a plugin

To give **My entry** a publication date, start from [My site](/concept/start/#open-the-sample-cartridge). Stop **Test** and make a copy of the site folder.

1. Download the [entry dates plugin ZIP](https://hub.webette.org/assets/downloads/plugin-entry-dates.zip). Extract the archive.
2. Create `_plugins` next to `webette.config.ts` if needed. Move the `entry-dates` folder into it. Check the exact path to the `.js` file.
3. Open `README.md` and `entry-dates.js`. If you trust the plugin, enable it in the [site configuration](/reference/glossary/#site-configuration).

```text
my-site/
├── webette.config.ts
└── _plugins/
    └── entry-dates/
        ├── README.md
        ├── entry-dates.js
        ├── LICENSE.txt
        └── NOTICE.txt
```

Insert this field after `export default {` in `webette.config.ts`. Keep the existing fields.

If `plugins` is already an array, add the path to the array. If `plugins` is `{ dir: "_plugins" }`, webette already discovers all the plugins inside that folder. [How loading order works](/reference/write-a-plugin/#load-a-plugin).

```ts
plugins: ["_plugins/entry-dates/entry-dates.js"],
```

## Check and remove the plugin

[Set the entry date](/features/tags-and-dates/#set-a-date). Press **Build**.

Read **Settings → Activity log**, then check `createdAt` in `_public/_model/entries/my-collection/my-entry.json`. The date can change even when the theme leaves it off the page.

In case of an error, [check the plugin files](/features/troubleshooting/#the-plugin-does-nothing). To disable the plugin, remove its path from the array. If the site scans the whole directory, move the plugin out of `_plugins`. Build again.

## Catalogue plugins

| Goal | Plugin and result |
| --- | --- |
| Preserve the date of an older entry | [Entry dates](https://hub.webette.org/plugins/entry-dates/) reads `created.webt` and `updated.webt`. |
| Match the background to a project photo | [Image color](https://hub.webette.org/plugins/image-color/) gives the template the first image’s average color. |
| Let readers follow new entries | [RSS](https://hub.webette.org/plugins/rss/) produces [`feed.xml`](/cookbook/offer-an-rss-feed/#check-the-feed). |
| Make a video poster | [Video](https://hub.webette.org/plugins/video/) uses FFmpeg and ffprobe to extract a frame and optionally produce an MP4 copy. |
| Prepare posts for AT Protocol | [Standard.site](https://hub.webette.org/plugins/standard-site/) prepares `.webette/plugins/standard-site.json`. |
| Request snapshots of your pages | [Wayback Machine](https://hub.webette.org/plugins/wayback/) prepares `.webette/plugins/wayback.json` from the sitemap. |

The last two plugins prepare data locally by default. Review destinations and content before enabling uploads as described in their READMEs. Keep credentials outside the site folder.

## Respond to a click in the browser

To enlarge text **after** a page opens, the script needs to travel with the site. Add these two lines before `<main>` in the [course wrapper](/reference/template-context/#wrapper).

```hbs
<button hidden data-reading aria-pressed="false">Large text</button>
<script src="{{asset 'reading.js'}}" defer></script>
```

Save this script in `_templates/assets/reading.js`.

```js
const button = document.querySelector("[data-reading]")
if (button) {
  button.hidden = false
  button.addEventListener("click", () => {
    const large = button.getAttribute("aria-pressed") !== "true"
    button.setAttribute("aria-pressed", String(large))
    document.body.style.fontSize = large ? "1.5rem" : ""
  })
}
```

Open a page and click **Large text** twice. The text grows and returns to its normal size without a new build. If the script is missing, the button stays hidden and the text remains readable.

To calculate a value **before** the browser receives the HTML, [write your first plugin](/developers/plugin/#choose-a-hook).

To connect a plugin to a theme script, [add a title search](/cookbook/search-articles/#choose-what-to-publish).
