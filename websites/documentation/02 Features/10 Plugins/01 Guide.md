# Catalogue plugins

A [plugin](/reference/glossary/#plugin) runs on your computer during a build. [Theme scripts](/themes/theme-assets/#browser-javascript) handle browser interactions.

## Install a plugin

> [!WARNING]
> A plugin can read and change your files. Stop **Test** and check its source and code before adding it to a site.

1. Extract the ZIP outside the site and read its `README.md`.
2. Place the plugin folder in `_plugins/` at the site root or in the folder specified by your configuration.
3. Check the `plugins` field in `webette.config.ts`.

| Value of `plugins` | Activation |
| --- | --- |
| List of paths | Add the path of the module to the list |
| `{ "dir": "_plugins" }` | Every subfolder of `_plugins/` loads automatically |
| No field | Add the `plugins` property alongside `site` |

For [Entry dates](https://hub.webette.org/assets/downloads/plugin-entry-dates.zip) (ZIP), the `_plugins/entry-dates/` folder contains `README.md` and `entry-dates.js`.

```ts
"plugins": ["_plugins/entry-dates/entry-dates.js"],
```

[Options in `pluginConfig`](/plugins/plugin-settings/) · [Load order](/reference/write-a-plugin/#load-a-plugin)

## Check and remove the plugin

- **Loading** — After **Build**, open `.webette/build/model/site.json`. Look for `"id": "entry-dates"` in the `plugins` list. [Missing ID or no effect](/features/troubleshooting/#the-plugin-does-nothing)
- **Result** — In the [entry’s JSON file](/reference/model-and-history/#find-entries-and-indexes), `createdAt` should match the [date in `created.webt`](/features/tags-and-dates/#set-a-date).
- **Removal** — Remove the path from the list or move the plugin out of the automatically loaded folder. Build again.

## Catalogue plugins

| Goal | Plugin and result |
| --- | --- |
| Preserve the date of an older entry | [Entry dates](https://hub.webette.org/plugins/entry-dates/) reads `created.webt` and `updated.webt`. |
| Match the background to a project photo | [Image color](https://hub.webette.org/plugins/image-color/) gives the template the first image’s average color. |
| Let readers follow new entries | [RSS](https://hub.webette.org/plugins/rss/) produces [`feed.xml`](/cookbook/offer-an-rss-feed/#check-the-feed). |
| Make a video poster | [Video](https://hub.webette.org/plugins/video/) uses FFmpeg and ffprobe to extract a frame and optionally produce an MP4 copy. |
| Prepare posts for AT Protocol | [Standard.site](https://hub.webette.org/plugins/standard-site/) prepares `.webette/plugins/standard-site.json`. |
| Request snapshots of your pages | [Wayback Machine](https://hub.webette.org/plugins/wayback/) prepares `.webette/plugins/wayback.json` from the sitemap. |

Standard.site and Wayback Machine prepare data locally by default. Check the contents before sending anything and keep credentials outside the site folder.
