# Media settings

In `webette.config.ts`, `images`, `audio` and `video` sit [alongside `site`](/reference/site-configuration/#minimal-file). In templates, use `route` for public links. The `path` field refers to a file on the build machine.

To display media in a theme, see [the image loop](/developers/media-in-templates/#show-a-photo-once) or [the audio and video players](/developers/media-in-templates/#add-controls-to-a-theme).

## Images

webette recognizes `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.avif`, `.svg`, `.ico` and `.apng`. By default it copies the source into `assets/images`.

The [block](/reference/glossary/#block) stores the file size, type and available dimensions in `content.meta`.

This example keeps all the defaults except one. Setting `requiresImageEngine: true` generates variants using Sharp.

```ts
images: {
  requiresImageEngine: true,
  sizes: { small: 480, medium: 960, large: 1440 },
  format: "webp",
  quality: 80,
  fit: "cover",
  outputDir: "assets/images",
  reencodeDefault: false,
},
```

| Key | Effect |
| --- | --- |
| `sizes` | Give each size a width in pixels or an object such as `{ width: 320, height: 240 }`. The maximum is 4,000 px per dimension. |
| `format` | `webp`, `jpeg`, `png` or `avif` for converted images. |
| `quality` | From 1 to 100. The result depends on the encoder. |
| `fit` | `cover` crops, `contain` adds padding, `fill` stretches. `inside` and `outside` preserve the aspect ratio and adjust the dimensions. |
| `outputDir` | The image directory inside the build output. |
| `reencodeDefault` | Set to `true` to convert the `default` copy at its original size too. |

## Choose a variant

For `02 Photo.jpg`, look at the [image block](/reference/model-and-history/#blocks) and its `content.variants` array. Each item lists a `name`, a `route` and any available dimensions.

Inside the block loop, request a variant explicitly.

```hbs
{{#if (eq type "image")}}
  {{image this variant="medium" alt="Three pots by the window"}}
{{/if}}
```

The helper lists the available widths in `srcset`. The browser chooses which file to download.

To get just one URL, use [`imageSrc`](/reference/template-helpers/#images-and-assets). Setting `images.defaultVariant` in the config alone does not change the `src` these helpers return.

If two variants share a URL, check `aliasOf` and `reason`.

A small source (`source-too-small`), missing dimensions (`dimensions-unknown`), missing Sharp (`sharp-missing`) or a conversion error (`generation-failed`) can all result in an alias of `default`.

To place the photo in your text, see [Add a photo](/features/images/#place-the-photo-in-the-text).

## Audio

`audio: { outputDir: "assets/audio" }` copies `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a` and `.aac` originals to this default location.

`content.meta` includes size and type. Depending on the file, you can also get duration, bitrate, sample rate, channels, codec, title, artist, album, year and genres.

## Video

`video: { outputDir: "assets/video" }` copies `.mp4`, `.mov`, `.webm`, `.m4v`, `.mkv` and `.avi` originals. To get a poster or an MP4 copy, [add the Video plugin](/features/audio-and-video/#make-a-video-poster).

**Before publishing**, test playback on your devices. A supported file can use a codec the browser cannot decode.

Also check the metadata of the original files you are sharing, especially location data on photos.
