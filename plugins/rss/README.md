# RSS

**Name**: RSS
**Author**: webette
**Version**: 1.1.0
**License**: Apache-2.0

Let people follow new posts from a feed reader. Copy this folder into
`_plugins` and add the following options to your `webette.config.ts`.

```ts
export default {
  site: { title: "Field notes", url: "https://example.org/" },
  plugins: ["_plugins/rss/rss.js"],
  pluginConfig: { rss: { collections: ["notes"], limit: 12 } },
};
```

Set your public address and use the slugs that appear in the URLs of your
collections. Build and look for `feed.xml` in the output folder. To let
browsers discover it, add this line to the head of the wrapper.

```html
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS">
```

The [RSS 2.0 feed](https://www.rssboard.org/rss-specification) lists up to
20 posts by default, newest first. Adjust `limit` from 1 to 500. A post's
`description.webt` provides its summary. The link is also its permanent
identifier. RSS reads the shared public model in memory. Drafts and
unlisted entries stay out, even in a preview. You can use RSS without
sharing the model as a separate `webette.json` file.

Omit `collections` for all listed collections and root entries. With a
selection, add `includeRoot: true` to include entries outside collections.
The plugin generates a local file and never contacts a service.
