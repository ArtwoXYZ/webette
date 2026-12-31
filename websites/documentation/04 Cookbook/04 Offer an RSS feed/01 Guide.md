# Offer an RSS feed

Readers can subscribe to an RSS feed to follow new entries without visiting the site. The webette RSS plugin writes `feed.xml` on each build.

The feed includes the twelve newest entries in **My collection**. The plugin sorts by creation date (`createdAt`), newest first, and breaks ties by address. Editing the text of an old entry keeps it in its original position.

## Prepare the site

1. Set the [public address of the site](/features/sitemap-and-server-settings/#public-address). For a local exercise, use `https://example.org` and remember to replace it before publishing.
2. Add [a summary to My entry](/features/names-and-descriptions/#add-a-description). The [plugin](/reference/glossary/#plugin) reads `description.webt`.
3. Stop the preview. Extract the [RSS plugin ZIP](https://hub.webette.org/assets/downloads/plugin-rss.zip) **outside the site**. [Check the source, README and code](/features/plugins/#install-a-plugin).
4. If you trust the plugin, move the `rss` folder into `_plugins`. You should now have `_plugins/rss/rss.js` and its `README.md`. If webette loads all of `_plugins`, the plugin is already set to run on the next build.

## Choose entries for the feed

For a site with no other plugins, add these two fields after `export default {` in `webette.config.ts`.

If `plugins` is already a list, add the RSS path to it. If webette discovers plugins in a folder, keep that setting. In either case, add `rss` to the options in `pluginConfig`.

```ts
plugins: ["_plugins/rss/rss.js"],
pluginConfig: { rss: { collections: ["my-collection"], limit: 12 } },
```

`my-collection` is the collection [slug](/reference/glossary/#slug) in `/my-collection/`.

Without `collections`, the feed includes all collections and top-level entries. With a selection, `includeRoot: true` adds top-level entries.

`limit` accepts 1 to 500 and defaults to 20.

In `_templates/wrapper/wrapper.hbs`, add this line before `</head>` so feed readers can discover the feed from the page.

```html
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS">
```

## Check the feed

Press **Build** and open `_public/feed.xml` in a text editor. In the `<item>` element, look for the entry title and full URL. In the exercise, the URL is `https://example.org/my-collection/my-entry/`. If the entry has a summary, look for it in `<description>`. Otherwise the plugin leaves that element out.

The URL also serves as a permanent ID. Changing it can make an old entry appear new.

The feed omits drafts and unlisted entries. The plugin writes a local file. After [publishing the site](/cookbook/publish-a-folder/#prepare-a-copy), open `/feed.xml` on your domain and add the URL to a feed reader.
