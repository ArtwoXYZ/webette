# RSS feed

The [RSS plugin](https://hub.webette.org/plugins/rss/) writes `feed.xml` at the root of the generated site. It uses the public model in memory. Sharing `webette.json` is optional.

## Prepare the site

[Install the plugin](/features/plugins/#install-a-plugin) and set `site.url` to the public site URL. In `webette.config.ts`, `plugins` and `pluginConfig` sit alongside `site`.

```ts
"plugins": ["_plugins/rss/rss.js"],
"pluginConfig": { "rss": { "collections": ["info"], "limit": 12 } },
```

| `pluginConfig.rss` | Default | Effect |
| --- | --- | --- |
| `collections` | All collections | List of collection [slugs](/reference/glossary/#slug) to include |
| `includeRoot` | Yes without a selection | `true` adds entries outside collections to a selection |
| `limit` | `20` | Maximum number of entries, from 1 to 500 |

## Feed discovery

In the [wrapper](/reference/template-context/#wrapper) `<head>`.

```html
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS">
```

## Check the feed

`_public/feed.xml` lists entries by creation date, newest first. It excludes drafts and unlisted entries, even during **Test**.

| Inside `<item>` | Source |
| --- | --- |
| `<title>` | Display title |
| `<link>` and `<guid>` | Full page URL. A change of address creates a new identifier |
| `<description>` | `description.webt`, if present |
| `<pubDate>` | [Creation date](/features/tags-and-dates/#set-a-date), even if the entry went online later |
