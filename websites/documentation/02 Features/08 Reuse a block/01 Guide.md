# Reuse a block on another page

Start with [a photo in My entry](/features/images/#place-the-photo-in-the-text) and [a second entry](/cookbook/write-a-first-post/#create-a-second-entry). Keep the original in `My collection/01 My entry/02 Photo.jpg`.

Pick one of these methods to show it in **My other entry**.

## In text

Insert this line between two paragraphs in `My collection/02 My other entry/01 Text.md`.

```md
![Three pots by the window](collection: My collection, entry: My entry, block: 02 Photo.jpg)
```

To offer a link to the picture instead, remove `!` and change the description to the link text.

```md
[View the photo](collection: My collection, entry: My entry, block: 02 Photo.jpg)
```

## As a separate block

To place the photo after the text, create `My collection/02 My other entry/03 reference.webt`. Write the collection, [entry](/reference/glossary/#entry) and full name of the source file on one line.

```text
collection: My collection, entry: My entry, block: 02 Photo.jpg
```

The `03` in the reference file name controls its position in the second entry. The `02` inside the file identifies the original photo. For a [block](/reference/glossary/#block) in a top-level entry, use `collection: root`.

## Check both pages

Replace the source photo with another picture under the same name and start **Test** again. Both pages should show the new photo.

If it’s missing from the build, check that the source page isn’t [a draft](/features/draft-ignore-and-unlisted/#keep-a-draft).

> [!TIP]
> The manual uses this technique. The diagram in [How webette reads your folders](/concept/start/#how-webette-reads-your-folders) is a Markdown block. The [first development lesson](/developers/first-site/#how-webette-reads-your-folders) includes it with `02 reference.webt`. Editing the block updates both lessons.
