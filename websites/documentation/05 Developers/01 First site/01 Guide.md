# Build a site from scratch

You’ll build a website yourself, starting with an empty folder. We’ll give it the title **My site**.

Create the folder wherever you like and give it a name of your choice. In the examples, we’ll call it `my-site`.

## Write the welcome message

In `my-site`, create a folder called `index`. webette reserves this name. Here, at the top level of the site, it tells webette that the files inside belong on the home page.

In `index`, create the file `01 Welcome.md`. Copy this sentence into it and save.

**`index/01 Welcome.md`**

```md
Welcome to my site.
```

This file is your first text **[block](/reference/glossary/#block)**. The path above the example, `index/01 Welcome.md`, starts in `my-site`. The same goes for the other file paths in this lesson.

## Create a collection and its first entry

To create an **[entry](/reference/glossary/#entry)**, put its blocks together in a folder. The folder that groups the entries forms a **[collection](/reference/glossary/#collection)**.

<dl class="structure">
  <div><dt>My collection</dt><dd>In <code>my-site</code>, create this folder next to <code>index</code>.</dd></div>
  <div><dt>01 My entry</dt><dd>In <code>My collection</code>, create the folder for the entry.</dd></div>
  <div><dt>01 Text.md</dt><dd>In <code>01 My entry</code>, create this file and copy the text below into it.</dd></div>
</dl>

**`My collection/01 My entry/01 Text.md`**

```md
I’ve set aside a corner of the kitchen for my seedlings.

## My heading

A packet of seeds, some soil and **three pots**.
```

Both paragraphs and the heading belong to one block. In [Markdown](/features/augmented-markdown/#write-text), `##` starts a second-level heading. We’ll use the entry folder name for the main heading on the page.

You choose the names of your collections, entries and blocks. The numbers set their order. Keep these names for now so the addresses match the examples.

## One entry and two indexes

These two text files will give you three [pages](/reference/glossary/#page). webette automatically creates an **[index](/reference/glossary/#index)** for the site and another for the collection.

<figure class="walk visit">
  <ol>
    <li><b>My site</b>The home page will show your welcome message and a link to the collection.<small>Site index</small></li>
    <li><b>My collection</b>The list of entries will contain a link to My entry.<small>Collection index</small></li>
    <li><b>My entry</b>The text from 01 Text.md will appear below the title.<small>Entry page</small></li>
  </ol>
</figure>

You’ve written the content. The next step is to tell webette how to turn it into HTML pages.
