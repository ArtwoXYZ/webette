# Media settings

Put these settings at the top level of `webette.config.ts`, next to `site` and `templates`. Each `outputDir` is relative to the generated folder. Use a URL path in your template, never a path from your computer.

```ts
images: {
  requiresImageEngine: true,
  sizes: { small: 480, medium: 960, large: 1440 },
  format: "webp",
  quality: 80,
  fit: "cover",
  outputDir: "assets/images",
  reencodeDefault: false,
  defaultVariant: "medium",
},
audio: { outputDir: "assets/audio" },
video: { outputDir: "assets/video" },
```

## Images

Image blocks accept `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.avif`, `.svg`, `.ico` and `.apng`. By default the original is copied. The block has a public `route`, a source `path` and a `content.meta` object with its size, type and dimensions when available.

Turn on `requiresImageEngine` to generate variants with Sharp. The example uses the standard widths. You can also give both dimensions, for example `small: { width: 320, height: 240 }`. The maximum setting is 4000 pixels per dimension.

- `format` accepts `jpeg`, `png`, `webp` or `avif`. The default is `webp`.
- `fit` accepts `cover`, `contain`, `fill`, `inside` or `outside`.
- `reencodeDefault` converts the default version without resizing it. Leave it off to copy the source as the default.
- `defaultVariant` chooses the preferred version for [image helpers](/reference/template-helpers/). The default choice is `default`. This example asks for `medium`.

Look in `content.variants` for each variant's `name`, `route` and dimensions. A file might be called `pier@small.webp`. When the source is too small, dimensions are missing or conversion fails, a variant can point to the default. Check `aliasOf` and `reason` before counting separate files.

## Audio

Audio blocks accept `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a` and `.aac`. The original goes to `assets/audio` by default. You can read the byte size and media type from `content.meta`. The metadata reader can also supply duration, bitrate, sample rate, channel count, codec, title, artist, album, year and genres.

## Video

Video blocks accept `.mp4`, `.mov`, `.webm`, `.m4v`, `.mkv` and `.avi`. The original goes to `assets/video` by default. Use the [Video plugin](/features/plugins/) to add a poster or an MP4 copy.

## Before publishing

A browser may support only some of these formats and codecs. Test [audio and video](/features/audio-and-video/) on the devices your readers use. Original files can include camera location or other personal metadata. Check or remove those details before adding media to a public page.
