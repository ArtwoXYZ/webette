# Organize menus and indexes

The **menu** links to different parts of the site. A **[collection index](/reference/glossary/#index)** is a page that lists the entries in one collection.

On a portfolio, for example, the menu might include a “Projects” link. Following it opens a page that introduces the collection and lists the projects.

## Introduce a collection

To put an introduction above the list, create a folder called `index` **inside** the collection. Put a text block in it.

<figure class="example">
  <div class="files"><b>My collection</b><span class="folder new">index</span><span class="inside">01 Introduction.md</span><span class="folder">01 My entry</span></div>
  <div class="paper"><b>My collection</b><span>This is where I write about the plants I grow in my kitchen.</span><span class="sample-link">My entry</span></div>
  <figcaption>The index folder gives the collection page its own content. It adds no entry to the list.</figcaption>
</figure>

This is the text of `01 Introduction.md` in the example.

```md
This is where I write about the plants I grow in my kitchen.
```

The name `index` is reserved. At the top level, it supplies the blocks for the home page. In a collection, it supplies the blocks for that collection’s index. The [theme](/reference/glossary/#theme) decides where they appear.

> [!CHECK]
> Has the list disappeared? Putting a text block directly in the collection folder can turn it into an entry. Move the block into the `index` subfolder.

## Choose the menu links

An automatic menu follows the organization of the site. The theme chooses how many levels to show.

- To add a top-level page, put the entry folder alongside your collections.
- To show another title, add a [name.webt file](/features/names-and-descriptions/#change-the-title) to the entry or collection.
- To keep an entry accessible at its address and leave it off lists, use [unlisted.webt](/features/draft-ignore-and-unlisted/#share-a-page-by-address).

## Hand-pick links

By default, the number at the start of a folder name sets its position in a list. For example, `01 My entry` comes before `02 My other entry`.

If the theme offers a hand-picked menu, the [navigation plan](/reference/navigation-plans/) sets its links and their order. Another option is to gather selected links in a text block.

An entry marked `unlisted.webt` drops out of a manual plan too, unless the plan [includes unlisted entries](/reference/navigation-plans/#options-and-filters). Links you write in a text block stay in place.
