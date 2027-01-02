# From a folder to HTML

In the [first lesson](/developers/first-site/), you named a folder `01 My entry`. The words “My entry” appear in the collection list, at the top of the entry page and in the browser tab. How does one folder name supply the title in all three places?

## Find the entry page

Open `my-site`. When you ran `build`, webette created an HTML file for each page on the site.

<figure class="example">
  <div class="files"><b>My collection</b><span class="folder">01 My entry</span><span class="inside">01 Text.md</span></div>
  <div class="files"><b>_public/my-collection</b><span class="folder">my-entry</span><span class="inside">index.html</span></div>
  <figcaption>The text block you wrote and the page webette built for the entry.</figcaption>
</figure>

Open `_public/my-collection/my-entry/index.html` in a text editor. Look for `<h1>`.

```html
<h1>My entry</h1>
```

In `_templates/layout/entry.hbs`, the line that produced this heading reads `<h1>{{displayName entry}}</h1>`. To fill in the title, webette used its **[data model](/reference/glossary/#data-model)**.

## Open the entry data

During a build, webette reads your folders and gathers the collections, entries, indexes and blocks into the model. You can inspect [the model from the last build](/reference/model-and-history/#find-entries-and-indexes) in `my-site/.webette/build/model`.

Open `entries/my-collection/my-entry.json` in this folder. If you can’t see `.webette`, set your file manager to show hidden files.

| Field | Value | Where does it come from? |
| --- | --- | --- |
| `rawName` | `01 My entry` | The full folder name. |
| `name` | `My entry` | webette removed the number. |
| `slug` | `my-entry` | The form of the name used in the address. |
| `route` | `/my-collection/my-entry/` | The entry address includes the collection address. |

By default, the [`displayName` helper](/reference/template-helpers/#names-and-values) reads `name`. That’s how **My entry** ends up in the `<h1>`.

## Follow a block

In the same JSON file, look for `blocks`. This is the list of blocks in the entry. The first one, `blocks[0]`, corresponds to `01 Text.md`.

Look for “three pots” from the last paragraph. You’ll find the phrase in two forms.

| Inside the block | Excerpt |
| --- | --- |
| `content.raw` contains the text from the Markdown file. | `**three pots**` |
| `content.html` contains the text converted to HTML. | `<strong class="webt-md">three pots</strong>` |

The loop in `entry.hbs` inserts the second version into the page with `{{{content.html}}}`. You can find the same `<strong>` tag in the HTML file you opened earlier.

To correct the text, edit `01 Text.md`. Each build recreates the JSON file and the HTML page from your files.

## The context of each page

The entry page needs the blocks in that entry. A collection index needs the list of its entries. The data webette passes to the template for the current page is its **[context](/reference/glossary/#context)**.

| Page | Layout | What it uses |
| --- | --- | --- |
| Home | `index.hbs` | `collections` for the link to **My collection** and `blocks` for the welcome message. |
| **My collection** index | `index.hbs` | `collection` for the heading and `entries` for the list of links. |
| **My entry** page | `entry.hbs` | `entry` for the heading and `blocks` for the text. |

### How a loop changes context

Open `_templates/layout/index.hbs` and look for the `{{#each entries}}` loop. On the index of **My collection**, it creates the link to **My entry**.

<figure class="scope">
  <div><b>My collection index</b><code>entries</code>
    <div><b>First entry</b><code>name → My entry</code><code>route → /my-collection/my-entry/</code></div>
  </div>
  <figcaption>Inside the loop, <code>this</code> refers to one entry at a time. After <code>{{/each}}</code> you’re back in the index context.</figcaption>
</figure>

Inside the loop, `{{displayName this}}` supplies the link text. On the entry page, `{{displayName entry}}` supplies the same title in `<h1>`. The [wrapper](/developers/first-site/#give-the-browser-tab-a-title) uses this expression in `<title>` for the browser tab.

## Change the title in all three places

From the terminal in `webette`, restart the preview.

```sh
bun run packages/engine/src/cli.ts serve "/path/to/my-site" --port 0
```

Open the address in the terminal and follow **My collection**. Leave this page open.

In `my-site/My collection/01 My entry`, create a file called [`name.webt`](/features/names-and-descriptions/#change-the-title) next to `01 Text.md`. Copy this line into it and save.

```text
My first seedlings
```

The link now reads **My first seedlings**. Follow it. The heading and the browser tab have changed too. The address still ends in `/my-entry/` because the folder name stayed the same.

When `name.webt` exists, `displayName` uses its contents first. You changed all three titles with one file.

Remove the `name.webt` file you just added. When **My entry** reappears, press **Ctrl+C** to stop the preview. The last build in `_public` and `.webette/build/model` is still intact.
