# Write a plugin

Let’s add “1 min read” to **My article**. The build will do the calculation. The browser will receive the result in the HTML.

Start with [the theme from the previous lesson](/developers/templates/#check-the-theme) or extract [My site (ZIP)](/assets/downloads/my-site.zip) into an empty `my-site` folder next to the [webette repository](/developers/first-site/#install-the-engine). Stop the preview.

## Choose a hook

A **plugin** is a JavaScript module that webette loads during a build. A **hook** is a function the engine calls at a specific point in that build.

We need all the text on a page. `onScan` runs too early, when the engine only knows the paths. `transformBlock` receives one block at a time. **`transformEntry`** receives the entry after processing all its blocks and before rendering a template. It’s [the right hook for this calculation](/reference/write-a-plugin/#transformentry).

## Describe the plugin

In `my-site`, create `_plugins/reading-time`. The loader reads four fields from the README header. Keep the field names in English and the four lines together.

**`_plugins/reading-time/README.md`**

```md
**Name**: Reading time
**Version**: 1.0.0
**Author**: webette
**License**: Apache-2.0

Estimates reading time at 200 words per minute.
```

## Calculate reading time

Create the following module next to the README. `entry` holds the page. `ctx` describes the current build. A plugin can [modify the entry or return a new one](/reference/write-a-plugin/#hook-order).

**`_plugins/reading-time/reading-time.js`**

```js
export default {
  pluginId: "reading-time",
  transformEntry(entry, ctx) {
    if (!ctx.readContent || entry.isIndex) return
    const text = entry.blocks
      .filter(block => !block.skipRender &&
        (block.type === "markdown" || block.type === "text"))
      .map(block => block.content?.raw ?? "")
      .join(" ")
    const words = text.match(/\S+/g)?.length ?? 0
    if (words) entry.readingMinutes = Math.ceil(words / 200)
  },
}
```

Skip indexes and builds that don’t read content. The filter keeps Markdown and plain text blocks used for rendering. The last line rounds up to whole minutes. At 200 words you get 1, at 201 words you get 2.

This estimate counts runs of non-space characters in source text, including standalone Markdown punctuation. It only covers top-level blocks. Adjust the rule for sites with code, captions or nested folders.

## Enable the plugin

In your own site, add the module path to the `plugins` array in `webette.config.ts`. A plugin runs with your permissions on this computer. Read its code before enabling it.

For this lesson, replace **the whole file** with this version. The `plugins` array activates the module. The `images` section uses the [required settings for format 2 cartridges](/reference/cartridge-format/#site-configuration) so you can share the site later.

**`webette.config.ts`**

```ts
export default {
  "site": {
    "title": "My site",
    "lang": "en"
  },
  "templates": {
    "root": "_templates",
    "assets": {
      "dir": "assets",
      "publicBase": "/assets"
    },
    "default": {
      "wrapper": "wrapper/wrapper.hbs",
      "layout": "layout/post.hbs",
      "index": "layout/index.hbs",
      "notFound": "layout/not-found.hbs",
      "accessForbidden": "layout/access-forbidden.hbs"
    }
  },
  "images": {
    "requiresImageEngine": true,
    "quality": 87,
    "sizes": {
      "small": 360,
      "medium": 880,
      "large": 1280
    }
  },
  "plugins": [
    "_plugins/reading-time/reading-time.js"
  ],
  "tags": {
    "generatePages": false
  }
};
```

## Show the result

The plugin supplies the `readingMinutes` field. The `{{#if}}` block keeps a page of pictures from displaying an empty reading time.

**`_templates/layout/post.hbs`**

```hbs
<article>
  {{#if collection}}
    <a href="{{collection.route}}">← {{displayName collection}}</a>
  {{/if}}
  <h1>{{displayName entry}}</h1>
  {{#if entry.readingMinutes}}
    <small>{{entry.readingMinutes}} min read</small>
  {{/if}}
  {{> blocks}}
</article>
```

## Test the plugin

From `webette`, run a build.

```sh
bun run packages/engine/src/cli.ts build ../my-site
```

1. In `_public/_model/entries/articles/my-article.json`, look for `"readingMinutes": 1`. The summary in `site.json` leaves out this field.
2. In `_public/articles/my-article/index.html`, look for `1 min read` below the title.
3. To verify the calculation, temporarily replace `200` with `10` in the plugin. Build again. Reading time goes up. Restore `200` and build again.

If the field is missing from JSON, [check that the plugin loaded](/features/troubleshooting/#the-plugin-does-nothing). If only the HTML is missing the text, check the layout and `entry.readingMinutes`.

Next, [package the site with its plugin](/developers/cartridge/#prepare-the-folder) or browse [the other hooks](/reference/write-a-plugin/#hook-order).
