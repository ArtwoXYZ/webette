# From a folder to HTML

An [entry](/reference/glossary/#entry) often appears in two places. In a collection listing, you see its title as a link. On the entry page, you can read the whole text.

Both pages draw on the same entry. To see why they show different things, follow one build from the folder to the browser. You don’t need to create any files yet.

## Read the folder structure

Imagine a site with one collection. Its only entry contains a single text block.

<figure class="example">
  <div class="files"><b>My collection</b><span class="folder">01 My entry</span><span class="inside">01 Text.md</span></div>
  <div class="paper"><b>My entry</b><span>I’ve set aside a corner of the kitchen for my seedlings.</span></div>
  <figcaption>The title comes from the entry folder. The paragraph comes from the Markdown file inside it.</figcaption>
</figure>

A **[collection](/reference/glossary/#collection)** groups entries. Each **entry** is made of **[blocks](/reference/glossary/#block)**. Here `01 Text.md` supplies one block. Adding a photo next to the text would give the same entry two blocks.

webette looks inside each folder to work out its role. Here the block `01 Text.md` makes `01 My entry` an entry. The `My collection` folder groups the entry folders together.

What would happen if you moved `01 Text.md` directly into `My collection`? webette would read `My collection` as an entry and the listing would disappear. To give the collection an introduction, put the block in its [`index` folder](/features/navigation-and-indexes/#introduce-a-collection).

An entry can also live directly in the site folder. A contact entry, for example, can stand on its own.

## How webette builds the site

Each time you run a [build](/reference/glossary/#build), the engine reads the site configuration and loads the plugins you enabled.

<figure class="walk">
  <ol>
    <li><b>Folders</b>webette finds the entries and their blocks.<small>01 Text.md</small></li>
    <li><b>Model</b>It reads the text and prepares its HTML.<small>content.html</small></li>
    <li><b>Pages</b>Templates assemble the HTML for each address.<small>index.html</small></li>
  </ol>
</figure>

The **[data model](/reference/glossary/#data-model)** is the site in memory. It holds collections, entries, their blocks and the relationships between them. A [plugin](/reference/glossary/#plugin) can add data, such as a reading time for each entry.

For each address, webette selects a [layout](/reference/glossary/#layout) and passes it the data for that page. The [wrapper](/reference/glossary/#wrapper) places the result inside the HTML document that the pages share.

The browser receives finished files. Following a link opens another page. The server has no templates to run when a reader clicks.

## The context of each page

A template’s **[context](/reference/glossary/#context)** is the data it can read while rendering. Consider the three addresses on this site.

| Page to render | Data to use |
| --- | --- |
| Home page `/` | `collections` includes **My collection**. Top-level entries are in `rootEntries`. |
| Collection index `/my-collection/` | `collection` is **My collection**. The `entries` list contains **My entry**. |
| Entry page `/my-collection/my-entry/` | `entry` is **My entry**. The `blocks` list contains its text block. |

The home page and the collection index can have blocks too. Use the special `index` folder to supply them.

Even an index without blocks gives the wrapper an `entry` object. The wrapper can therefore read `entry.route` on all three pages. See [index contexts](/reference/template-context/) for the fields available with each folder structure.

On all three pages, `site.title` gives the site title and `model` gives access to the full data model. For a public listing, start with the list prepared for that page. It takes account of entries the author has chosen to leave out.

### How a loop changes context

On the collection index, you want one link per entry. The template starts with the page, where it finds the `entries` list. On each pass through the loop it reads **one entry in that list**.

<figure class="scope">
  <div><b>My collection index</b><code>entries</code>
    <div><b>First entry</b><code>name → My entry</code><code>route → /my-collection/my-entry/</code></div>
  </div>
  <figcaption>Inside the loop, the name and address belong to the entry. When the loop ends, the template returns to the index context.</figcaption>
</figure>

On the entry page you loop over `blocks`. The context on each pass is now **one block**. This is where you can read the HTML for the text. [See the corresponding Handlebars expressions](/reference/template-context/#read-data-inside-a-loop).

## Follow a block

Imagine adding this sentence to `01 Text.md`.

```md
A packet of seeds, some soil and **three pots**.
```

Here’s how the bold phrase changes during the build.

| Where to look | What you find |
| --- | --- |
| File and block’s `content.raw` field | `**three pots**` |
| Same block’s `content.html` field | `<strong class="webt-md">three pots</strong>` inside the paragraph |
| Page in the browser | **three pots** |

The engine interprets Markdown. The template decides where the result goes on the page.

## Open the entry data

After **Build**, inspect the [data model](/reference/model-and-history/#find-entries-and-indexes) in `.webette/build/model`. You can check the text of each block as the template receives it. The pages for visitors are in `_public`.

- `site.json` gives you [an overview of the site](/reference/model-and-history/#find-entries-and-indexes).
- `entries/my-collection/my-entry.json` describes this entry. Its first block is in `blocks[0]`.
- `indexes` contains data for the indexes you gave blocks to.

Edit the original files. The next build replaces generated files, including these JSON exports.

To check a field added by a plugin, open the individual entry JSON. The summary in `site.json` includes only some fields. For example, [reading time](/developers/plugin/#test-the-plugin) appears only in the detailed file.

## Rename the folder

For `01 My entry`, webette keeps the full name in `rawName`, the name without the number in `name` and the short form `my-entry` in `slug`. The [route](/reference/glossary/#route) gives the page address.

Changing the number changes the default order. Renaming the folder to `01 My renamed entry` changes the route in this example too. To change the title and keep existing links, use [name.webt](/features/names-and-descriptions/#change-the-title).

## Choose where to make a change

- **The entry text** lives in its Markdown block.
- **The collection links** come from the index layout, using `entries`.
- **The markup for a photo** can live in a [partial](/reference/glossary/#partial) shared by several layouts.

### From a plugin to the page

To show reading time below a title, the [plugin in lesson four](/developers/plugin/) counts the words in the entry. It assumes 200 words per minute and rounds up to the nearest whole minute.

During the build, webette calls a plugin function called a [hook](/reference/glossary/#hook). The function receives the entry to update and a `ctx` object, the **hook context**. The plugin can check this object to see whether the engine has read the file contents before counting the words.

<figure class="walk">
  <ol>
    <li><b>Plugin</b>The hook counts words and calculates reading time.<small>120 words</small></li>
    <li><b>Template</b>The layout reads the duration added to the entry.<small>readingMinutes → 1</small></li>
    <li><b>Browser</b>The reader sees the duration under the title.<small>1 min read</small></li>
  </ol>
</figure>

The **template context** contains the entry with its new `readingMinutes` field. The plugin has already done the calculation. The template can show the same reading time on the entry page and in the collection listing.
