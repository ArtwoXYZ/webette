# Images, audio and video

Inside `{{#each blocks}}`, `this` is the current block.

| Field | Value |
| --- | --- |
| `type` | `"image"`, `"audio"` or `"video"` for media |
| `name` | Name without number or extension |
| `route` | Public file address |
| `content.meta.renderedInline` | Image already in the Markdown |
| `content.variants` | Image variants |
| `content.meta.poster` | Poster URL supplied by the Video plugin |

## Show a photo once

```hbs
{{#each blocks}}
  {{#if (eq type "image")}}
    {{#unless content.meta.renderedInline}}
      {{image this alt=name variant="medium"}}
    {{/unless}}
  {{/if}}
{{/each}}
```

The [text block](/features/images/) already displays images inserted in Markdown. Testing `renderedInline` avoids duplicates on the same page. [Reusing an image elsewhere](/features/reuse-a-block/) preserves the original display.

### Generate image sizes

`variant="medium"` requests the 960 px version by default. To generate [variants](/reference/media-settings/#images), add this property to `webette.config.ts`.

```ts
"images": {
  "requiresImageEngine": true,
  "format": "webp",
  "quality": 80
},
```

## Add controls to a theme

```hbs
{{#each blocks}}
  {{#if (eq type "audio")}}
    <audio controls preload="metadata" src="{{route}}" aria-label="{{name}}"></audio>
  {{else if (eq type "video")}}
    <video controls preload="metadata" src="{{route}}" aria-label="{{name}}"></video>
  {{/if}}
{{/each}}
```

[Duration, bitrate and other audio block fields](/reference/media-settings/#audio)

## Show the video poster

Inside the `video` branch with the [Video plugin](https://hub.webette.org/plugins/video/).

```hbs
<video controls preload="metadata" src="{{route}}" aria-label="{{name}}"
       {{#if content.meta.poster}}poster="{{content.meta.poster}}"{{/if}}>
</video>
```

The player keeps the original video file. [Poster and MP4 options](https://tangled.org/artwo.xyz/webette/blob/main/plugins/video/README.md)

## Add captions to a video

Inside `<video>`, for a [WebVTT](https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API/Web_Video_Text_Tracks_Format) file stored in [theme assets](/themes/theme-assets/).

```hbs
<track kind="captions" src="{{asset 'interview.en.vtt'}}"
       srclang="en" label="English" default>
```

**`interview.en.vtt`**

```text
WEBVTT

00:00:00.500 --> 00:00:02.500
Where did you sow the basil?

00:00:03.000 --> 00:00:05.000
In the kitchen, by the window.
```

### One track per video

This convention uses the slugs of the collection, entry and block. It assumes every video in the collection has captions.

```hbs
{{#if @root.collection}}
  <track kind="captions" srclang="en" label="English" default
         src="{{asset 'captions'}}/{{@root.collection.slug}}/{{@root.entry.slug}}/{{slug}}.en.vtt">
{{/if}}
```

The browser requests every file you specify. When only some videos have captions, check their `route` before adding a `<track>`. [Cartridge ZIP files](/reference/cartridge-format/) exclude `.vtt` files.
