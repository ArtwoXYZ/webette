# Menus and link lists

A menu can follow the folder structure or a list of links chosen by the author. The theme determines how it appears.

## Choose your links

| Goal | Where to make the change |
| --- | --- |
| List collections and entries automatically | The theme uses [`{{#menu}}`](/reference/navigation-plans/#automatic-menu). Folders and visibility determine the available links. |
| Choose links, groups and order | Write a [navigation plan](/reference/navigation-plans/#manual-list) in `navigation.webt`. The theme needs to display this kind of block. |
| Add a few links within a page | Use a [Markdown list](/features/augmented-markdown/#link-two-pages) inside a text block. |

## List inside a Markdown block

A list can link to several levels of the site. These three links point to the `Info` collection, its `Hours` entry and the heading `## Getting here` in that entry.

```md
- [All information](collection: Info)
- [Opening hours](collection: Info, entry: Hours)
- [Directions](collection: Info, entry: Hours#Getting here)
```

For a list on its own page, put the block in an entry folder. This link points to a `Links` entry outside any collection.

```md
[Useful links](collection: root, entry: Links)
```

## Missing or unexpected link

The automatic menu filters out [unlisted entries](/features/draft-ignore-and-unlisted/). A manual plan can [change these filters](/reference/navigation-plans/#options-and-filters). Links in a text block stay as written.
