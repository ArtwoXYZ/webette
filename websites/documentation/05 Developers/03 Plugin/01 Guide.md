# Write a plugin

Let’s add “1 min read” to **My entry**. The build will do the calculation. The browser will receive the result in the HTML.

Start with [the theme from the previous lesson](/developers/templates/#check-the-theme) or extract [My site (ZIP)](/assets/downloads/my-site.zip) into an empty `my-site` folder next to the [webette repository](/developers/first-site/#install-the-engine). Stop the preview.

## Choose a hook

A **[plugin](/reference/glossary/#plugin)** is a JavaScript module that webette loads during a build. A **[hook](/reference/glossary/#hook)** is a function the engine calls at a specific point in that build.

We need all the text blocks in an entry to estimate reading time. When are they available?

- `onScan` gives us file paths. The engine has yet to read the text.
- `transformBlock` receives one block at a time.
- [`transformEntry`](/reference/write-a-plugin/#transformentry) gives us the entry with all its blocks processed, just before the template renders. We’ll use this hook.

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

Create this module next to the README. Its `transformEntry` hook takes two arguments.

- `entry` holds the data for an entry or an index. Check `entry.isIndex` to tell them apart.
- `ctx` describes the current build. Check `ctx.readContent` to see whether the engine reads file contents.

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

The plugin skips indexes and builds that skip reading file contents. It keeps Markdown and plain text blocks used for rendering.

The last line [adds a field to the entry](/reference/write-a-plugin/#hook-order). It rounds the reading time up to whole minutes. For 200 words, `readingMinutes` is `1`. For 201 words, it’s `2`.

This estimate counts runs of non-space characters in source text, including standalone Markdown punctuation. It only covers top-level blocks.

Adjust the rule for sites with code, captions or nested folders.

## Enable the plugin

In your own site, add the module path to the `plugins` array in `webette.config.ts`. A plugin runs with your permissions on this computer. Read its code before enabling it.

The `plugins` array is the only addition to the sample site configuration. Here’s the complete file so you can compare it with yours. Keep the paths you chose for your templates.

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
      "layout": "layout/entry.hbs",
      "index": "layout/index.hbs",
      "notFound": "layout/not-found.hbs",
      "accessForbidden": "layout/access-forbidden.hbs"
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

**`_templates/layout/entry.hbs`**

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

1. In `_public/_model/entries/my-collection/my-entry.json`, look for `"readingMinutes": 1`. The summary in `site.json` leaves out this field.
2. In `_public/my-collection/my-entry/index.html`, look for `1 min read` below the title.
3. To verify the calculation, temporarily replace `200` with `10` in the plugin. Build again. Reading time goes up. Restore `200` and build again.

If the field is missing from JSON, [check that the plugin loaded](/features/troubleshooting/#the-plugin-does-nothing). If only the HTML is missing the text, check the layout and `entry.readingMinutes`.

Next, [package the site with its plugin](/developers/cartridge/#prepare-the-folder) or browse [the other hooks](/reference/write-a-plugin/#hook-order).
