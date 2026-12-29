# Offer an RSS feed

The RSS plugin runs locally. It writes one XML file alongside your pages. Start with the [Blog starter](/concept/learn-more/) and download the [RSS plugin ZIP](https://tangled.org/artwo.xyz/webette/raw/dev/websites/hub.webette.org/_templates/assets/downloads/plugin-rss.zip).

## Install the plugin

Extract it into `_plugins` in your site folder. Check for `_plugins/rss/rss.js` and `_plugins/rss/README.md`. Review them before turning the plugin on.

Set your public URL under **Settings → Site settings → Site details**. Use the real address of your site so the links make sense in a feed reader.

## Choose the posts

Add these lines immediately after `export default {` in `webette.config.ts`. Keep the other fields. If the site already uses plugins, extend the existing list.

```ts
plugins: ["_plugins/rss/rss.js"],
pluginConfig: { rss: { collections: ["posts"], limit: 12 } },
```

Put this line above `</head>` in `_templates/wrapper/wrapper.hbs` to let readers discover the feed.

```html
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS">
```

## Check the feed

Build the site and open `_public/feed.xml` in a text editor. Find a recent post and check that its link uses your public address. Look for its summary from `description.webt`. The About page, drafts and unlisted posts stay out. Include `feed.xml` when you [publish the folder](/cookbook/publish-a-folder/).
