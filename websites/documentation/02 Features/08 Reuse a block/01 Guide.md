# Reuse a block

Use an internal image link to put a photo in a paragraph. Use a reference file to add a whole block from another entry in the middle of a sequence.

## Place an existing block

Create a file called `03 reference.webt` in the receiving entry. Give it a single line.

```text
collection: Posts, entry: First light, block: 02 The pier.jpg
```

The number controls where the referenced picture appears. Edit the source and build again to update both pages. Keep the reference filename distinct from any other block in the entry.

## Link to the same picture

An ordinary Markdown link lets a visitor open the file separately.

```md
[Open the picture](collection: Posts, entry: First light, block: 02 The pier.jpg)
```

Use `collection: root` to target a page directly in the site folder. Check the path and extension if a reference cannot be found. A published entry should never depend on a draft.
