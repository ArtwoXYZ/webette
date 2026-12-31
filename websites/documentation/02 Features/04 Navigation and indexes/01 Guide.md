# Organize menus and indexes

Open [My site](/concept/start/#open-the-sample-cartridge). The **menu** on the home page links to Articles. Follow that link. The page that lists your articles is the **collection index**. The list grows when you add a new article folder.

## Introduce a section

1. Open `Articles` and create an `index` folder next to `01 My article`.
2. Save the text below in `Articles/index/01 Introduction.md`.
3. In **Test → Website**, open **Articles**.

```md
This is where I write about the plants I grow in my kitchen.
```

The sentence appears between the **Articles** heading and the first link. The menu has no extra “index” link.

```text
Articles/
├── index/
│   └── 01 Introduction.md
└── 01 My article/
    └── 01 Text.md
```

If the list vanishes, check the file location. Text directly inside `Articles` can turn the collection into [a page with groups of blocks](/concept/everything-is-a-folder/#one-page-or-a-section). The `index` folder lets you introduce a section while keeping its list.

## Choose the menu links

- To [add My page](/concept/everything-is-a-folder/#create-my-page) to the home page, create its folder next to `Articles`.
- To show **My writing** in place of **Articles**, enter the new title in `Articles/name.webt`. The address stays `/articles/`.
- To reorder the articles, [number their folders](/cookbook/write-a-first-post/#change-the-order). To remove an article from the list while keeping its URL, [add `unlisted.webt`](/features/draft-ignore-and-unlisted/#share-a-page-by-address).

## Hand-pick links

For a selection of links independent of the menu, [write a reading list in Markdown](/cookbook/make-a-reading-list/#choose-your-links).

Building a theme? The [`menu` helper](/reference/navigation-plans/#automatic-menu) builds a list from your folders. To let authors choose labels and nesting, have the template render [`navigation.webt` blocks](/reference/navigation-plans/#manual-list) as well.
