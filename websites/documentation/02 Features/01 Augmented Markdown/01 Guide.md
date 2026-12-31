# Write and link with Markdown

Open `My collection/01 My entry/01 Text.md` in [My site](/concept/start/#open-the-sample-cartridge).

In a [Markdown](/reference/glossary/#markdown) file, a few characters mark a heading, list or link. Save and check the page under **Test → Website**.

## Write text

Leave a blank line between paragraphs. The theme uses the folder name as the main heading. Use `##` for sections and `###` for subsections.

```md
I’ve saved a corner of the kitchen for my seedlings.

## Supplies

- A packet of seeds
- Some soil
- **Three pots**

I keep everything *by the window*.
```

Single asterisks give italics and double ones give bold.

webette also reads tables, footnotes, checklists and strikethrough. To move part of a text, save it in `02 More.md` and change the number.

> [!NOTE]
> By default, webette also reads `.txt` blocks as Markdown. To keep them as plain text, turn off **Read .txt as Markdown** in [site settings](/reference/site-settings/#page-layout). Check that your theme displays `text` blocks.

Use `.md` or `.txt` in a cartridge. A site opened directly from a folder also accepts `.markdown` and `.mdown`.

## Link two pages

Write these two links in separate paragraphs in `index/01 Welcome.md`. The first opens the collection index. The second takes you straight to the [entry](/reference/glossary/#entry).

```md
[Browse the collection](collection: My collection)

[Read the first entry](collection: My collection, entry: My entry)
```

Use folder names without numbers, even if you changed the [display title](/features/names-and-descriptions/#change-the-title). Between two entries in the same collection, `[Read the first entry](entry: My entry)` is enough. For [a top-level entry](/concept/everything-is-a-folder/#create-my-page), use `[Contact me](collection: root, entry: My page)`.

## Link to a heading

To jump straight to the supplies, add the heading after `#` in the link destination. Put this link on the home page.

```md
[See the supplies](collection: My collection, entry: My entry#Supplies)
```

Follow it. The address ends in `/my-collection/my-entry/#supplies`. On the page itself use `[Supplies](#supplies)`. A second identical heading gets the suffix `-2`.

## Insert an image

If you put `02 Photo.jpg` next to the text, use its full name. The exclamation mark displays the picture inline. Leave it out to make a link that opens the picture.

```md
![Three pots by the window](block: 02 Photo.jpg)
```

You can also [write a caption](/features/images/#add-a-caption) and [reuse a picture from another entry](/features/reuse-a-block/#in-text).

## If a link fails

Check [the log](/reference/logging/#read-the-latest-operation). Verify the collection, entry and file extension. A link can work in a preview and break in a public build if it points to a draft.

Examples inside backticks and code blocks stay literal. Raw HTML can appear in the rendered page. Check the source of text you add.
