# Organize menus and indexes

Open [My site](/concept/start/#open-the-sample-cartridge). Click **My collection** in the **menu** on the home page. The **[collection index](/reference/glossary/#index)** lists the [entries](/reference/glossary/#entry) in the collection. Add an entry and its link will appear here.

## Introduce a collection

1. Open `My collection` and create an `index` folder next to `01 My entry`.
2. Save the text below in `My collection/index/01 Introduction.md`.
3. In **Test → Website**, open **My collection**.

```md
This is where I write about the plants I grow in my kitchen.
```

The sentence appears between the **My collection** heading and the first link. The menu has no extra “index” link.

```text
My collection/
├── index/
│   └── 01 Introduction.md
└── 01 My entry/
    └── 01 Text.md
```

If the list disappears, check the file location.

A text file directly inside `My collection` can turn the collection into an **entry**. Its subfolders then become groups of blocks.

Move the introduction into `My collection/index` to bring the list back.

## Choose the menu links

- To [add My page](/concept/everything-is-a-folder/#create-my-page) to the home page, create its folder next to `My collection`.
- To show **My writing** in place of **My collection**, enter the new title in `My collection/name.webt`. The address stays `/my-collection/`.
- To reorder the entries, [number their folders](/cookbook/write-a-first-post/#change-the-order). To remove an entry from the list while keeping its URL, [add `unlisted.webt`](/features/draft-ignore-and-unlisted/#share-a-page-by-address).

## Hand-pick links

For a selection of links independent of the menu, [write a reading list in Markdown](/cookbook/make-a-reading-list/#choose-your-links).

Building a theme? The [`menu` helper](/reference/navigation-plans/#automatic-menu) builds a list from your folders. To let authors choose labels and nesting, have the template render [`navigation.webt` blocks](/reference/navigation-plans/#manual-list) as well.
