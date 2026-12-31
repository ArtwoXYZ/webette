# Plugins

A plugin adds a feature when webette builds the site. Install only plugins you trust. They run on your computer with access to your files.

A cartridge comes with its plugins in place. For example, the [Portfolio cartridge](https://hub.webette.org/starters/portfolio/) includes all four plugins used by Mica.

## Add a plugin to an existing site

1. Download one ZIP below. Extract it into a folder called `_plugins` next to `webette.config.ts`.
2. Read the README inside the new folder. Check the code before enabling it.
3. Add its path to the `plugins` list in your configuration. Keep any existing site and template settings.
4. Save, rebuild and read the activity log.

For example, the Entry dates plugin should be at `_plugins/entry-dates/entry-dates.js`. Add this property inside the exported object.

```ts
plugins: ["_plugins/entry-dates/entry-dates.js"],
```

## Downloads

- [Entry dates](https://hub.webette.org/assets/downloads/plugin-entry-dates.zip) reads the date of publication and the last revision from two small files.
- [Image color](https://hub.webette.org/assets/downloads/plugin-image-color.zip) gives the template the average colour of each page’s first picture, as in Mica.
- [RSS](https://hub.webette.org/assets/downloads/plugin-rss.zip) writes `feed.xml` for the collections you choose.
- [Video](https://hub.webette.org/assets/downloads/plugin-video.zip) uses FFmpeg to make a poster, read clip details and optionally make an MP4.
- [Standard.site](https://hub.webette.org/assets/downloads/plugin-standard-site.zip) prepares records for an AT Protocol account. Inspect `.webette/plugins/standard-site.json` before sending anything.
- [Wayback Machine](https://hub.webette.org/assets/downloads/plugin-wayback.zip) prepares capture requests for the public URLs in the sitemap. Read `.webette/plugins/wayback.json` after a build.

Normal builds with these plugins stay local. For the last two, the README explains how to opt in to an external action. Check the destination and the list of pages first. Keep credentials outside the site folder.

See [Write a plugin](/reference/write-a-plugin/) for the hooks and their order.
