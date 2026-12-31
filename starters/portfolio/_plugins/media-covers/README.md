# Media covers

**Name**: Media covers
**Author**: webette
**Version**: 1.0.0
**License**: Apache-2.0

Copy this folder into `_plugins` and add `"_plugins/media-covers/media-covers.js"`
to the site's `plugins` list. Place a picture beside a video with the same
name, including any numeric prefix, for example `01 Dawn.jpg` and `01 Dawn.mp4`.

The video gets a `content.meta.poster` URL and the image is skipped when
rendering the entry. Projects with just a video work as before. No FFmpeg
installation is needed. Use a single picture per film.

For a public Vimeo clip, put a link like `https://vimeo.com/123456` on
its own in `01 Dawn.vimeo.txt`, next to `01 Dawn.jpg`. The plugin stores
the number in `content.meta.vimeo` on the picture. Mica contacts Vimeo
only when someone opens the film. The build never downloads remote media.

On the projects page, `entry.thumbnail.image` points to the first visible
picture or film cover. If the first work is a film without a cover, use
`entry.thumbnail.video` for a video preview instead.

For multi-frame images recognised by Sharp, such as animated GIF and WebP,
`content.meta.still` points to a static preview. Use it when the visitor
prefers reduced motion. Leave `images.reencodeDefault` off so that the
original file keeps its animation.
