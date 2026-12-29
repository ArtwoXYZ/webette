# Augmented Markdown

Save your text as `01 Story.md` inside an entry. Each Markdown file is a block. Add another numbered file when you want to move a whole section without cutting and pasting text.

## Format a paragraph

```md
## On the pier

We watched the **first** boat come in.

- A long rope
- A blue coat
- Three gulls
```

webette reads headings, emphasis, links and lists. You can also use tables, footnotes, checklists and strikethrough. Files ending in `.markdown` or `.mdown` work too. A starter that already prints the entry title usually needs `##` for sections.

The main text of a `.txt` file is treated as Markdown by default. To keep it plain, turn off **Read .txt as Markdown** in the Markdown settings and use a template that displays text blocks.

## Link to an entry

In these examples, the site contains a collection named `Posts`, a page called `First light` in it, and an `About` page at the top level.

```md
[All the letters](collection: Posts)
[First light](entry: First light)
[The pier](collection: Posts, entry: First light#On the pier)
[About me](collection: root, entry: About)
```

You can omit the collection when linking to another entry in the same one. Include it when you cross into a different section. An automatic heading link uses lowercase words with dashes. Repeated headings on one page receive distinct links, such as `#notes` and `#notes-2`.

## Place a picture

```md
![Blue railings on the pier](block: 02 The pier.jpg, variant: medium)
```

The filename is the one inside the entry. The words in square brackets describe the image. For a picture from another page, add `collection` and `entry` before `block`. See [Images](/features/images/) for sizing and captions.

## When a link looks wrong

Check the activity log for unresolved links. Match the names on disk, including the file extension when linking to a block. A renamed entry or an excluded draft can leave a link with no destination.

The special syntax stays literal inside code spans and fenced code blocks. Only include Markdown and raw HTML from people you trust.
