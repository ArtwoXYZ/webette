# Navigation and indexes

webette can make an index at `/` and another at each collection’s address. The layout decides what to show there. A blog might list titles. A portfolio might show the first photograph from each entry.

## Add an introduction

Create an `index` folder at the top of your site. Put `01 Welcome.md` in it. The home page layout receives this text in `blocks`. To introduce a collection instead, put the `index` folder inside that collection.

```text
Posts/
├── index/
│   └── 01 About these posts.md
├── 01 First light/
│   └── 01 Story.md
└── 02 The return/
    └── 01 Story.md
```

If you put the introduction directly in `Posts`, the folder can become an entry and the two posts become folder blocks. Keep the introduction inside `index`.

## Choose a reading order

An entry can include a file called `navigation.webt`. A layout that handles navigation blocks can show the items in the order you write them.

```text
name: Two letters
- collection: Posts
  - entry: The return
  - entry: First light
```

Use two spaces per level. Leave the file empty to ask for the whole site menu. For a menu that follows every change to the folders, a template can also use the `menu` helper.

[Navigation plans](/reference/navigation-plans/) explains the filters and [a custom home page](/cookbook/change-the-home-page/) shows how to select a different layout.
