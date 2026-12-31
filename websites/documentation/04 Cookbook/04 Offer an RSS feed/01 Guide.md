# Offer an RSS feed

An RSS feed lets people follow new [entries](/reference/glossary/#entry) in a feed reader.

In [My site](/concept/start/#open-the-sample-cartridge), we’ll include the twelve latest entries in **My collection**. Top-level entries such as **My page** will stay out of the feed.

## Prepare the site

1. Set the [public address of the site](/features/sitemap-and-server-settings/#public-address). For a local exercise, use `https://example.org` and remember to replace it before publishing.
2. Add [a summary to My entry](/features/names-and-descriptions/#add-a-description). The [plugin](/reference/glossary/#plugin) reads `description.webt`.
3. Extract the [RSS plugin ZIP](https://hub.webette.org/assets/downloads/plugin-rss.zip) into `_plugins`. You should have `_plugins/rss/rss.js` and its `README.md`. [Check the plugin](/features/plugins/#install-a-plugin).

## Choose entries for the feed

Insert these fields in `webette.config.ts` after `export default {`. If the site already loads plugins, extend the existing fields.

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

Press **Build** and open `_public/feed.xml` in a text editor. Look for **My entry**, its summary and `https://example.org/my-collection/my-entry/` if you kept the sample address.

The URL also serves as a permanent ID. Changing it can make an old entry appear new.

The feed omits drafts and unlisted entries. The plugin writes a local file. After [publishing the site](/cookbook/publish-a-folder/#prepare-a-copy), open `/feed.xml` on your domain and add the URL to a feed reader.
