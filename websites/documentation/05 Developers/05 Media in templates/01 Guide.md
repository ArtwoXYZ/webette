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
