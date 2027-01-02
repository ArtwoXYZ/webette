# Add a plugin

A [plugin](/reference/glossary/#plugin) runs during the [build](/reference/glossary/#build). The entry dates plugin, for example, reads a file in each entry before webette sorts the entries by date.

For an interaction after the page opens, such as a button that enlarges the text, use [a theme script](/features/templates-and-layouts/#respond-to-a-click-in-the-browser).

## Install a plugin

Suppose you have a collection called `My collection` and want to set a publication date for `01 My entry`. First check whether the site already uses `entry-dates`. Look for the `plugins` field in `webette.config.ts`.

> [!WARNING]
> A plugin runs on your computer with access to your files. Stop the preview before installation. Check the source, code and README before putting a plugin in your site.

1. Extract the [entry dates plugin archive](https://hub.webette.org/assets/downloads/plugin-entry-dates.zip) outside the site. Read `README.md` and `entry-dates.js`.
2. If you trust the plugin, put the `entry-dates` folder inside `_plugins` next to `webette.config.ts`. This gives you the path to tell webette about.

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
"plugins": ["_plugins/entry-dates/entry-dates.js"],
```

## Check and remove the plugin

[Set the entry date](/features/tags-and-dates/#set-a-date). Press **Build**.

In the [data model](/reference/model-and-history/), check `createdAt` in `.webette/build/model/entries/my-collection/my-entry.json`. The date can change even when the theme leaves it off the page.

If something goes wrong, [check the plugin files](/features/troubleshooting/#the-plugin-does-nothing).

To disable the plugin, remove its path from the `plugins` array. Directory discovery has no switch for individual plugins. Move the `entry-dates` folder outside the site or replace discovery with an explicit list of the plugins to load. Rebuild the site.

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
