# Images and captions

Put the file in an entry or index folder. It becomes an **image block**. With [name sorting](/reference/names-and-addresses/#reading-order), its number controls the position among the other blocks.

## Place the photo in the text

In a Markdown block, put `![description](block: filename)` where you want the image. Include the number and extension. The text in brackets describes the image for people who can’t see it.

```md
![Three pots by the window](block: 02 Photo.jpg)
```

Without `!` you get a link to the image. To [reuse an image from another entry](/features/reuse-a-block/#in-text), give its location before `block:`.

## Add a caption

`figure: true` groups the image and caption together. `caption:` supplies the visible text.

```md
![Three pots by the window](block: 02 Photo.jpg, figure: true, caption: Day 1)
```

A comma followed by an option name and `:` starts another option. Use `%2C` to keep that comma in the caption.

## Choose a size

| Option | Result |
| --- | --- |
| `variant: default` | Original image |
| `variant: small`, `medium` or `large` | Requested variant if [generated](/reference/media-settings/#images) |
| `sizes:` | Expected display size passed to the browser |
| `loading: lazy` | Lets the browser delay loading |

A missing size can fall back to the original. Even if you display a small version, webette may copy the original to the site. Remove GPS coordinates from photos before publishing if you want to keep them private.

## If the photo appears twice

A theme that displays the text and all image blocks may repeat an image already in the text. The [media template](/developers/media-in-templates/#show-a-photo-once) can skip it using `content.meta.renderedInline`.
