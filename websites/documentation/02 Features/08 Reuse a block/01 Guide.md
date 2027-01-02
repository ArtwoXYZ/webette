# Reuse a block

Keep one source file for a block used in more than one entry. The next build will pick up edits wherever the block appears.

## In text

Use `collection:` and `entry:` for the source folders, then `block:` for the full filename. For a photo in `Photos/Interiors/02 Photo.jpg`, the form with `!` displays the image.

```md
![Three pots by the window](collection: Photos, entry: Interiors, block: 02 Photo.jpg)
```

The form without `!` links to the file.

```md
[View photo](collection: Photos, entry: Interiors, block: 02 Photo.jpg)
```

## As a separate block

In the entry where you want the block to appear, add a file named `reference.webt`. Give the location of the source block on one line.

```reference
collection: Photos, entry: Interiors, block: 02 Photo.jpg
```

You can name the file `03 reference.webt` to set its position among the blocks. For an entry outside a collection, use `collection: root`.

## Reuse text that contains a link

Short links in reused text resolve within the entry displaying it. To keep the original destination, include the collection and entry in the source text.

## Missing block

Check the file number and extension. Draft entries are absent from the build. An unlisted entry can supply a block to a public page.
