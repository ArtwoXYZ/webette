# Write and link with Markdown

Open `Articles/01 My article/01 Text.md` in [My site](/concept/start/#open-the-sample-cartridge). In a Markdown file, a few characters mark a heading, list or link. Save and check the page under **Test → Website**.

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

Single asterisks give italics and double ones give bold. webette also reads tables, footnotes, checklists and strikethrough. To move part of a text, save it in `02 More.md` and change the number.

## Link two pages

In `index/01 Welcome.md` put each link in a separate paragraph. The first opens a section. The second opens a page in that section.

```md
[All my articles](collection: Articles)

[Read my article](collection: Articles, entry: My article)
```

Use folder names without numbers even if you changed the [displayed title](/features/names-and-descriptions/#change-the-title). Between two pages in the same section, `[Read the first one](entry: My article)` is enough. For a [top-level page](/concept/everything-is-a-folder/#create-my-page), use `[Contact me](collection: root, entry: My page)`.

## Link to a heading

To jump straight to the supplies, add the heading after `#` in the link destination. Put this link on the home page.

```md
[See the supplies](collection: Articles, entry: My article#Supplies)
```

Follow it. The address ends in `/articles/my-article/#supplies`. On the page itself use `[Supplies](#supplies)`. A second identical heading gets the suffix `-2`.

## Insert an image

If you put `02 Photo.jpg` next to the text, use its full name. The exclamation mark displays the picture inline. Leave it out to make a link that opens the picture.

```md
![Three pots by the window](block: 02 Photo.jpg)
```

You can also [write a caption](/features/images/#add-a-caption) and [reuse a picture from another article](/features/reuse-a-block/#in-text).

## If a link fails

Check [the log](/reference/logging/#read-the-latest-operation). Verify the collection, entry and file extension. A link can work in a preview and break in a public build if it points to a draft.

Sites accept `.md`, `.markdown` and `.mdown`. Use `.md` for a cartridge. By default, webette also reads `.txt` as Markdown. To keep plain text, turn off **Read .txt as Markdown** in [site settings](/reference/site-settings/#page-layout). Check that the theme displays `text` blocks.

Examples inside backticks and code blocks stay literal. Raw HTML can appear in the rendered page. Check the source of text you add.
