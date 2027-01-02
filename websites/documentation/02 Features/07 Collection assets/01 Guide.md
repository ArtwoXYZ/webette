# Collection cover

## Display the first image

In the collection index layout or the layout of an entry in that collection.

```hbs
{{#with (firstBlockOfType collection.assets "image")}}
  {{image this alt=name variant="medium"}}
{{/with}}
```

`firstBlockOfType` selects the first image in `collection.assets`. Without an image, `with` renders nothing. `alt=name` uses the block name without its number or extension.

## Prepare the folder

| Inside a collection | Theme data |
| --- | --- |
| `_assets/01 Cover.webp` | Image block in `collection.assets` |
| `index/01 Introduction.md` | Block in `blocks` on the index |
| `01 Hours/01 Text.md` | Block in an entry in `entries` |

`_assets` is a reserved name. This folder accepts images, audio and video. On the home page, inside `{{#each collections}}`, replace `collection.assets` with `assets`.

[Image variants](/reference/media-settings/#choose-a-variant) · [Theme assets](/themes/theme-assets/)
