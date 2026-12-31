# Media settings

In `webette.config.ts`, `images`, `audio` and `video` sit [alongside `site`](/reference/site-configuration/#minimal-file). In templates, use `route` for public links. The `path` field refers to a file on the build machine.

To display media in a theme, see [the image loop](/developers/media-in-templates/#show-a-photo-once) or [the audio and video players](/developers/media-in-templates/#add-controls-to-a-theme).

## Images

webette recognizes `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.avif`, `.svg`, `.ico` and `.apng`. By default it copies the source into `assets/images`.

The [block](/reference/glossary/#block) stores the file size, type and available dimensions in `content.meta`.

This example keeps all the defaults except one. Setting `requiresImageEngine: true` generates variants using Sharp.

```ts
"images": {
  "requiresImageEngine": true,
  "sizes": { "small": 480, "medium": 960, "large": 1440 },
  "format": "webp",
  "quality": 80,
  "fit": "cover",
  "outputDir": "assets/images",
  "reencodeDefault": false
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

For just the URL, use [`imageSrc`](/reference/template-helpers/#images-and-assets). Without an explicit `variant`, both helpers look at `site.images.defaultVariant`. If there’s no preference they use `default`.

### Choose a size for the theme

Two settings have different jobs. The top-level `images` field in `webette.config.ts` produces the files. The `images` field inside `site` sets the theme’s preference.

```ts
"site": {
  "title": "My site",
  "lang": "en",
  "images": { "defaultVariant": "small" }
},
"images": { "requiresImageEngine": true },
```

For an 880-pixel-wide photo, `{{imageSrc this}}` now gives the URL of the 480-pixel `small` variant. `{{imageSrc this variant="default"}}` returns the full-size URL. If a requested variant is missing, the helper tries the theme’s preference, then the block URL.

### Explain an unexpected result

If two variants share a URL, check `aliasOf` and `reason`.

A small source (`source-too-small`), missing dimensions (`dimensions-unknown`), missing Sharp (`sharp-missing`) or a conversion error (`generation-failed`) can all result in an alias of `default`.

If you see `sharp-missing`, the engine couldn’t load Sharp on the computer building the site.

- The desktop download normally includes Sharp’s native components. Check that you have the full package for your operating system and processor. If the warning persists, [include the warning from the log](/reference/logging/#report-a-problem) in your report.
- With the repository CLI, run `bun install --frozen-lockfile` again from `webette` on the build computer and restart the preview. Check `content.variants` with a photo wider than 960 pixels.

To place the photo in your text, see [Add a photo](/features/images/#place-the-photo-in-the-text).

> [!WARNING]
> Even when the theme displays a smaller image, the original in `assets/images` may still be accessible. Check its metadata, especially GPS coordinates. To keep them private, use a copy of the photo with that information removed before you build.

## Audio

`audio: { outputDir: "assets/audio" }` copies `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a` and `.aac` originals to this default location.

`content.meta` includes size and type. Depending on the file, you can also get duration, bitrate, sample rate, channels, codec, title, artist, album, year and genres.

## Video

`video: { outputDir: "assets/video" }` copies `.mp4`, `.mov`, `.webm`, `.m4v`, `.mkv` and `.avi` originals. To get a poster or an MP4 copy, [add the Video plugin](/features/audio-and-video/#make-a-video-poster).

**Before publishing**, test playback on your devices. A supported file can use a codec the browser cannot decode.

> [!NOTE]
> For a [cartridge](/reference/cartridge-format/#choose-a-format), choose files that the ZIP accepts from the start. Format 2 allows `.mp4` and `.webm` videos. A `.mov` or `.mkv` file can work in the site folder and prevent insertion of the ZIP.
