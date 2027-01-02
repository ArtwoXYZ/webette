# Media settings

[`webette.config.ts`](/reference/site-configuration/) · `images`, `audio` and `video` sit alongside `site`.

| Block | `outputDir` default | Recognized extensions |
| --- | --- | --- |
| `image` | `assets/images` | `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.avif`, `.svg`, `.ico`, `.apng` |
| `audio` | `assets/audio` | `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a`, `.aac` |
| `video` | `assets/video` | `.mp4`, `.mov`, `.webm`, `.m4v`, `.mkv`, `.avi` |

In [templates](/developers/media-in-templates/), `route` gives the published file address. `path` is the source file path.

## Images

By default webette copies the original. This configuration enables variants with Sharp while keeping the other defaults.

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

> [!WARNING]
> The original may remain accessible even when the theme displays a smaller image. Remove private metadata such as GPS coordinates from the source file before building.

## Choose a variant

| Inside `{{#each blocks}}` | Result |
| --- | --- |
| `{{image this variant="medium" alt=name}}` | `<img>` with available widths in `srcset` |
| `{{imageSrc this variant="small"}}` | Small image URL |
| `{{imageSrc this variant="default"}}` | Full-size image URL |

[Helpers](/reference/template-helpers/#images-and-assets) try the requested variant, the theme preference, then the block address. The browser chooses the download using `srcset` and `sizes`.

### Choose a size for the theme

`images` controls the files to generate. `site.images.defaultVariant` sets the theme preference.

```ts
"site": { "images": { "defaultVariant": "small" } },
"images": { "requiresImageEngine": true },
```

### Explain an unexpected result

`content.meta` contains the file size, type and known dimensions. In `content.variants` each variant lists its `name`, `route` and available dimensions. `aliasOf` identifies a reused variant.

| `reason` | Cause |
| --- | --- |
| `source-too-small` | Source smaller than the requested size |
| `dimensions-unknown` | Unknown dimensions |
| `generation-failed` | Conversion failed. Check the log |
| `sharp-missing` | Sharp unavailable on the build machine |

For `sharp-missing`, check the app installation for your system and processor. In the repository, run `bun install --frozen-lockfile` again and restart the preview.

## Audio

`audio.outputDir` receives the original files. In an [audio block](/developers/media-in-templates/#add-controls-to-a-theme), `{{content.meta.duration}}` displays the duration in seconds. Available fields depend on the file.

| Field | Value |
| --- | --- |
| `content.meta.duration` | Duration in seconds |
| `content.meta.bitrate` | Bitrate in bits per second |
| `content.meta.sampleRate` | Sample rate in Hz |
| `content.meta.channels` | Number of channels |
| `content.meta.size`, `content.meta.mime` | Size in bytes, MIME type |
| `content.meta.codec` | Audio codec |
| `content.meta.title`, `content.meta.artist`, `content.meta.album` | Track title, artist, album |
| `content.meta.year`, `content.meta.genre` | Year, array of genres |

## Video

`video.outputDir` receives original files. The [Video plugin](https://hub.webette.org/plugins/video/) generates a poster and optionally an MP4 copy. Check codec support in the intended browsers.

A [format 2 cartridge](/reference/cartridge-format/#choose-a-format) accepts `.mp4` and `.webm` videos.
