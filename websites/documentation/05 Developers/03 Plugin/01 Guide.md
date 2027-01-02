# Write a plugin

Continue in `my-site` with [the theme from the previous lesson](/developers/templates/). You’ll display **1 min read** below the title of **My entry**.

You’ll write a [plugin](/reference/glossary/#plugin) to estimate the reading time from the text blocks of each entry. Each build will repeat the calculation with the latest text.

The module is written in JavaScript. To adapt it, you’ll need to be able to read a function and loop over an array. You can follow the calculation below using the text of **My entry**.

## Choose a hook

A **[plugin](/reference/glossary/#plugin)** is a JavaScript module that webette loads during a build. A **[hook](/reference/glossary/#hook)** is a function the engine calls at a specific point in that build.

We need all the text blocks in an entry to estimate reading time. When are they available?

- `onScan` gives us file paths. The engine has yet to read the text.
- `transformBlock` receives one block at a time.
- [`transformEntry`](/reference/write-a-plugin/#transformentry) receives an entry after its blocks have been processed. We can count the words and add a duration here. The template reads it later, during rendering.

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

- `entry` holds the entry data. The hook also receives indexes backed by an `index` folder, identified by `entry.isIndex`. An automatic index without a folder exists only at render time and never goes through this hook.
- `ctx` describes the current build. Check `ctx.readContent` to see whether the engine reads file contents.

The plugin uses the hook context, `ctx`, during the build. Later, the template receives the [page context](/concept/the-webette-model/#the-context-of-each-page). The plugin attaches the reading time to `entry` so the template can read it there.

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

### Follow the calculation

The first condition stops the calculation for an index or when the engine skips file contents. For **My entry**, `entry.blocks` contains the block `01 Text.md`.

| JavaScript | What happens to this block |
| --- | --- |
| `.filter(…)` | We keep the block because it contains Markdown and `skipRender` is off. A photo would drop out. |
| `.map(…)` | We replace each block in the list with its source text. `?.` handles a missing `content` when we look up `raw`. Then `?? ""` supplies an empty string. |
| `.join(" ")` | We join the texts with a space between them. Here we only have one. |
| `text.match(/\S+/g)` | We find each run of non-whitespace characters. `##` counts as one run. Our block gives us **23**. |

`?.length ?? 0` gives the number of matches, or zero when there are none.

`Math.ceil(23 / 200)` rounds up to the next whole minute. The plugin [adds a field to the entry](/reference/write-a-plugin/#hook-order) called `readingMinutes` with the value `1`. If there’s no text, the field stays absent.

## Enable the plugin

In your own site, add the module path to the `plugins` array in `webette.config.ts`. A plugin runs with your permissions on this computer. Read its code before enabling it.

The `plugins` array is the only addition to your configuration. Here’s the complete file so you can compare it with yours. Keep the paths you chose for your templates.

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

<figure class="walk">
  <ol>
    <li><b>Plugin</b>The plugin counts words in 01 Text.md and estimates reading time.<small>23 groups of characters</small></li>
    <li><b>Entry</b>It adds the result to the data for My entry.<small>readingMinutes → 1</small></li>
    <li><b>Template</b>The layout displays the time below the heading.<small>1 min read</small></li>
  </ol>
</figure>

The plugin supplies the `readingMinutes` field. The `{{#if}}` block keeps a page of pictures from displaying an empty reading time.

**`_templates/layout/entry.hbs`**

```hbs
<article>
  {{#if collection}}
    <a href="{{collection.route}}">← {{displayName collection}}</a>
  {{/if}}
  {{#if entry.isDraft}}<p class="draft">Draft</p>{{/if}}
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
bun run packages/engine/src/cli.ts build "/path/to/my-site"
```

1. In `.webette/build/model/entries/my-collection/my-entry.json`, look for `"readingMinutes": 1`. The summary in `site.json` leaves out this field.
2. In `_public/my-collection/my-entry/index.html`, look for `1 min read` below the title.
3. In the plugin, replace `200` with `10`. Build again. With the 23 groups in this example, the title is now followed by **3 min read**. Restore `200` and build again to get **1 min read**.

If the field is missing from JSON, [check that the plugin loaded](/features/troubleshooting/#the-plugin-does-nothing). If only the HTML is missing the text, check the layout and `entry.readingMinutes`.

## Count text in subfolders too

The course plugin counts top-level blocks. Keep that version for the cartridge. If your own theme also displays text from a subfolder, here’s how to include it in the count.

In `reading-time.js`, add this function before `export default`.

```js
function countWords(blocks) {
  let total = 0
  for (const block of blocks) {
    if (block.skipRender) continue
    if (block.type === "markdown" || block.type === "text") {
      const text = block.content?.raw ?? ""
      total += text.match(/\S+/g)?.length ?? 0
    }
    if (block.subBlocks) total += countWords(block.subBlocks)
  }
  return total
}
```

Inside `transformEntry`, replace the lines from `const text = entry.blocks` through the calculation of `words` with one line, `const words = countWords(entry.blocks)`. Keep the initial condition and the `if (words) …` line.

The function calls itself on the folder’s children in `subBlocks`. This counts each text once. If `skipRender` is set on a folder, the entire folder is skipped.

With 200 words in a top-level block and one word inside a subfolder, you should get **2 min read**. Check the field in the entry’s JSON. The course theme itself only displays top-level blocks.
