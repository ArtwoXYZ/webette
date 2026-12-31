# Render media in a theme

An image, audio or video [block](/reference/glossary/#block) has a public address. The theme decides where to show it, what size to use and when to leave it out. These examples use the `blocks` list of an entry.

## Show a photo once

A photo in the folder may already appear in the text through a [Markdown link](/features/images/#place-the-photo-in-the-text). webette then marks the image block with `content.meta.renderedInline`.

Inside the loop, check that field before calling the [image helper](/reference/template-helpers/#images-and-assets).

```hbs
{{#each blocks}}
  {{#if (eq type "image")}}
    {{#unless content.meta.renderedInline}}
      {{image this alt=name variant="medium"}}
    {{/unless}}
  {{/if}}
{{/each}}
```

This loop handles photos only. To keep text and players too, use the `renderedInline` check in the `image` branch of your [partial](/developers/templates/#create-a-partial).

The marker applies within the current entry. If **My other entry** [uses a photo from **My entry**](/features/reuse-a-block/#in-text), the picture can still appear on its own on the original page.

## Generate image sizes

`variant="medium"` requests the medium version. To generate it, add this field alongside `site` in `webette.config.ts` or adapt your existing `images` field.

```ts
images: {
  requiresImageEngine: true,
  format: "webp",
  quality: 80,
},
```

Run another build. Inspect `content.variants` on the block to see which sizes webette produced. A variant may reuse the original if the picture is already small enough. [Available widths and formats](/reference/media-settings/#images).

## Add controls to a theme

In the context of an audio or video block, `route` is the address of the file copied for the browser. The HTML elements provide playback controls.

```hbs
{{#each blocks}}
  {{#if (eq type "audio")}}
    <audio controls preload="metadata" src="{{route}}" aria-label="{{name}}"></audio>
  {{else if (eq type "video")}}
    <video controls preload="metadata" src="{{route}}" aria-label="{{name}}"></video>
  {{/if}}
{{/each}}
```

To combine both examples, use a single loop over `blocks` with a branch for each type. You can share that loop across layouts with [a partial for the blocks](/developers/templates/#create-a-partial).

If the player stays empty, open its address directly in the browser. Check the file format and paths in the [audio](/reference/media-settings/#audio) and [video](/reference/media-settings/#video) settings.

## Add captions to a video

Take the [filmed interview](/features/audio-and-video/#position-the-player). We want two lines of dialogue to appear as `02 Interview.mp4` plays. A [WebVTT file](https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API/Web_Video_Text_Tracks_Format) gives each line a start and end time.

In the course theme, create `_templates/assets/interview.en.vtt` in UTF-8. Leave a blank line after `WEBVTT` and between cues.

```text
WEBVTT

00:00:00.500 --> 00:00:02.500
Where did you sow the basil?

00:00:03.000 --> 00:00:05.000
In the kitchen, by the window.
```

In the `video` branch of the loop, replace `<video>…</video>` with this player. The condition attaches the track only to the interview, identified by its `route`.

```hbs
<video controls preload="metadata" src="{{route}}" aria-label="{{name}}">
  {{#if (eq route "/assets/video/my-collection/my-entry/interview.mp4")}}
    <track kind="captions" src="{{asset 'interview.en.vtt'}}"
           srclang="en" label="English" default>
  {{/if}}
</video>
```

Play the film in the preview and pick **English** in the captions menu. The first line appears half a second in. Adjust the timings and video address to match your entry.

> [!NOTE]
> A theme can serve this file on a regular site. The current [cartridge formats](/reference/cartridge-format/) do not allow `.vtt` files in the ZIP.
