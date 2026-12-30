# Image color

**Name**: Image color
**Author**: webette
**Version**: 1.0.0
**License**: Apache-2.0

Copy this folder into `_plugins` and add `"_plugins/image-color/image-color.js"`
to the site's `plugins` list. Use the resulting hex colour in any template.

```hbs
<article {{#if entry.imageColor}}style="--accent: {{entry.imageColor}}"{{/if}}>
```

The first visible image file in the entry, including in a group, wins. A
reference to another entry is not an image file. The plugin samples its
first frame at up to 320 pixels per side and averages the sRGB channels
weighted by opacity. The console supplies Sharp. A missing decoder, an
unreadable image or a completely transparent picture leaves the value unset.
Give the template a fallback, for example `color: var(--accent, #222)`.

No image processing runs in the reader's browser. The colour is recomputed
on each build. During a preview, editing a paragraph can reuse the colour
of an unchanged picture.
