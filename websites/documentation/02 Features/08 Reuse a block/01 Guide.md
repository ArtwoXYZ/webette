# Reuse a block on another page

Start with [a photo in My article](/features/images/#place-the-photo-in-the-text) and [a second article](/cookbook/write-a-first-post/#create-a-second-article). Keep the original in `Articles/01 My article/02 Photo.jpg`. Pick one of these methods to show it in **My other article**.

## In text

Insert this line between two paragraphs in `Articles/02 My other article/01 Text.md`.

```md
![Three pots by the window](collection: Articles, entry: My article, block: 02 Photo.jpg)
```

To offer a link to the picture instead, remove `!` and change the description to the link text.

```md
[View the photo](collection: Articles, entry: My article, block: 02 Photo.jpg)
```

## As a separate block

To place the photo after the text, create `Articles/02 My other article/03 reference.webt`. Write the collection, entry and full name of the source file on one line.

```text
collection: Articles, entry: My article, block: 02 Photo.jpg
```

The `03` in the reference file name controls its position on the second page. The `02` inside the file identifies the original photo. For a block in a top-level page, use `collection: root`.

## Check both pages

Replace the source photo with another picture under the same name and start **Test** again. Both pages should show the new photo. If it’s missing from the build, check that the source page isn’t [a draft](/features/draft-ignore-and-unlisted/#keep-a-draft).
