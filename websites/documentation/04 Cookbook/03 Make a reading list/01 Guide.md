# Make a reading list

A collection [index](/features/navigation-and-indexes/#introduce-a-collection) grows with each new entry. A reading list lets you pick a few links, add your own comments and suggest a reading order.

## Choose your links

Take a collection called `My collection` with a folder called `01 My entry` inside it. In one of the entry’s text blocks, the line `## My heading` marks the start of a section.

That gives you three different places to link to. Create an entry called `Reading list` next to `My collection` and add a block called `01 Links.md`.

```md
- [Read the first entry](collection: My collection, entry: My entry)
- [Jump to the second part](collection: My collection, entry: My entry#My heading)
- [Browse the collection](collection: My collection)
```

<figure class="example">
  <div class="files"><b>Reading list</b><span>01 Links.md</span></div>
  <div class="paper"><b>Reading list</b><span class="sample-link">Read the first entry</span><span class="sample-link">Jump to the second part</span><span class="sample-link">Browse the collection</span></div>
  <figcaption>The links lead to an entry, a section of that entry and the collection index. The words in square brackets supply each link’s label.</figcaption>
</figure>

For the second link, copy the [heading from the block](/features/augmented-markdown/#link-to-a-heading) after `#`. If you edit the heading later, update the link too.

## Invite readers from the home page

Add a link to the list in a text block in the home page’s `index` folder.

```md
New here? [Start with this reading list](collection: root, entry: Reading list).
```

`root` tells webette to look for the `Reading list` entry at the top level of the site, outside any collection.

## Check the links

Open the reading list from your home page. Its address ends in `/reading-list/`. The second link leads to `/my-collection/my-entry/#my-heading`.

> [!NOTE]
> If the entire block already fits on screen, the browser may have no room to scroll. The end of the address tells you which heading the link points to.
