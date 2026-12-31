# Text and links in Markdown

A `.md` file supplies a text [block](/reference/glossary/#block). That one block can hold several paragraphs, headings, lists and links. [Markdown](/reference/glossary/#markdown) tells webette how to display them.

## Write text

Take a file called `01 Text.md`. Leave a blank line between paragraphs. Start a heading with two hash signs followed by a space.

```md
I’ve set aside a corner of the kitchen for my seedlings.

## My heading

- A packet of seeds
- Some soil
- **Three pots**

I keep everything *by the window*.
```

<figure class="example">
  <div class="files"><b>01 My entry</b><span>01 Text.md</span></div>
  <div class="paper"><b>My entry</b><span>I’ve set aside a corner of the kitchen for my seedlings.</span><strong>My heading</strong><ul><li>A packet of seeds</li><li>Some soil</li><li><strong>Three pots</strong></li></ul><span>I keep everything <em>by the window</em>.</span></div>
  <figcaption>The theme displays the entry title. The heading, list and both paragraphs come from the same block.</figcaption>
</figure>

A dash starts a list item. One pair of asterisks gives you italics and two pairs give you bold text. For another level of heading, use `###`.

> [!NOTE]
> By default, the same marks work in `.txt` files. You can [turn off Markdown for these files](/reference/site-settings/#page-layout) if your theme supports plain text blocks.

## Add a table or a task list

Vertical bars separate the columns. The row of dashes separates the headings from the data.

```md
| Seedlings | Pots |
| --- | --- |
| Basil | 2 |
| Mint | 1 |
```

For a task list, write `[ ]` or `[x]` after the dash. Tick the boxes by editing the file. Put `~~` on either side of a word to cross it out.

```md
- [x] Fill the pots
- [ ] Sow the ~~parsley~~ basil
```

## Add a footnote

Put `[^1]` next to the words you want to annotate. Write the note on a separate line in the **same block**. Readers can jump from one to the other.

```md
The mint sprouted first.[^1]

[^1]: Both pots of basil were in the shade.
```

## Link two pages

To open a page from a text block, put **the words readers can click** in brackets and **the destination** in parentheses.

```md
[See the collection](collection: My collection)

[Read the entry](collection: My collection, entry: My entry)
```

Here the `My collection` folder holds `01 My entry`. webette can find this entry with either `entry: 01 My entry` or `entry: My entry`. The shorter form lets you change the number without editing the link.

If you change the [display title](/features/names-and-descriptions/#change-the-title) with `name.webt`, keep [the folder name in the destination](/reference/names-and-addresses/#which-name-goes-in-a-link). The words in brackets stay as you wrote them.

- For another entry in the same collection, `[Read on](entry: My other entry)` is enough.
- For an entry directly in the site folder, write `[Contact me](collection: root, entry: My page)`.
- For another website, use its address, for example `[webette](https://webette.org/)`.

## Link to a heading

Suppose you want to open **My entry** at the line `## My heading` in the block above. In the text that contains the link, add `#My heading` after the entry name.

```md
[Go to this section](collection: My collection, entry: My entry#My heading)
```

The browser opens the entry page and moves to the heading. The end of the address, `#my-heading`, identifies that place on the page. It’s called an **anchor**.

On the same page, `[Go to this section](#my-heading)` is enough.

If **My heading** appears again in a second text block in this entry, webette gives it the anchor `#my-heading-2`. Numbering follows the order of the headings across files. Moving blocks can therefore change which passage a link opens. Give each section a distinct heading if you plan to share a link to it.

To reach the second heading from another entry, use its full anchor.

```md
[See the second section](collection: My collection, entry: My entry#my-heading-2)
```

## Insert an image

Use `block:` to place another block inside the text. Here, `02 Photo.jpg` sits next to `01 Text.md`.

```md
![Three pots by the window](block: 02 Photo.jpg)
```

The `!` displays the picture. The words in brackets describe it. If you remove the `!`, those words become a link to the picture.

The photo is still a block in the entry. The **My site** theme sees that the text already includes it and [avoids showing it twice](/features/images/#if-the-photo-appears-twice).

## If a link fails

- **The page doesn’t open.** Check the folder name in the destination. If it only works in the preview, check whether the entry is [a draft](/features/draft-ignore-and-unlisted/#keep-a-draft).
- **The page opens at the top.** Check that the text after `#` matches the heading. On a short page the whole section may already be visible.
- **You see the brackets and parentheses.** An example inside backticks appears as written. Put your link in the body text. The [log](/reference/logging/#read-the-latest-operation) can also tell you about missing destinations.
