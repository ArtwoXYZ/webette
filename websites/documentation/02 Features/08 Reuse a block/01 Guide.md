# Reuse a block in another entry

Two [entries](/reference/glossary/#entry) can show the same photo without a second copy of the file. Replace the original and both pages change together.

<figure class="example">
  <div class="files"><b>01 My entry</b><span>01 Text.md</span><span class="new">02 Photo.jpg</span></div>
  <div class="files"><b>02 My other entry</b><span>01 Text.md</span></div>
  <figcaption>Both folders belong to My collection. The photo stays in My entry. In My other entry, you tell webette where to find it.</figcaption>
</figure>

Choose one of the following methods based on where the photo belongs.

## In text

To show the photo **between two paragraphs**, insert this line in the `01 Text.md` block in **My other entry**.

```md
![Three pots by the window](collection: My collection, entry: My entry, block: 02 Photo.jpg)
```

To let readers open the photo themselves, remove `!` and give the link a label.

```md
[View the photo](collection: My collection, entry: My entry, block: 02 Photo.jpg)
```

## As a separate block

Want to move the photo without editing the text? In **My other entry**, create `03 reference.webt` next to `01 Text.md`. Give the location of the original [block](/reference/glossary/#block) on one line.

```reference
collection: My collection, entry: My entry, block: 02 Photo.jpg
```

The `03` in `03 reference.webt` places the photo after the text. The `02` in `02 Photo.jpg` is part of the original file name.

> [!NOTE]
> If the block comes from a top-level entry, write `collection: root` in place of the collection name.

## Check both pages

Preview the original entry, then open the one that reuses the photo. If the second page is missing the photo, check the full file name, including the number and extension.

If the photo appears in the preview but disappears from the build, check that the source entry isn’t [a draft](/features/draft-ignore-and-unlisted/#keep-a-draft).

## Reuse text that contains a link

To reuse the text from **My entry**, replace `02 Photo.jpg` with `01 Text.md` in `03 reference.webt`.

An [unlisted entry](/features/draft-ignore-and-unlisted/#share-a-page-by-address) is still available as a source. If you reuse its text in a public entry, anyone visiting that page can read it.

On the **My other entry** page, a short target such as `block: 02 Photo.jpg` looks for the picture in **My other entry**. To keep the original picture on both pages, give its full location **in the original text**.

```md
![Three pots by the window](collection: My collection, entry: My entry, block: 02 Photo.jpg)
```
