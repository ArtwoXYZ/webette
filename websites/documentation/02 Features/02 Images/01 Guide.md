# Images

Put `02 A boat by the pier.jpg` next to your text. On a starter that displays image blocks it appears after `01 Story.md`. A descriptive filename also gives the template useful text for readers who cannot see the picture.

## Place a picture between two lines

```md
The fog cleared a little.

![A boat by the pier](block: 02 A boat by the pier.jpg)

By noon we could see the other shore.
```

For a caption, ask for a figure.

```md
![A boat by the pier](block: 02 A boat by the pier.jpg, figure: true, caption: Low tide)
```

A picture placed inside Markdown is marked as `content.meta.renderedInline`. A template can use that flag to avoid showing it again as a separate block. The starters do this.

## Pick a size

The original is copied when the image engine is off. To generate smaller copies, enable the image engine in your site configuration. The default widths are 480, 960 and 1440 pixels. A small source is never enlarged to meet a larger width.

```ts
images: {
  requiresImageEngine: true,
  defaultVariant: "medium",
  format: "webp",
  quality: 80,
}
```

Use `variant: small`, `medium`, `large` or `default` in a Markdown image. If a smaller copy cannot be made, the helper can use the original. Check the log for missing image support or an unreadable file.

## Use a template

```hbs
{{#each blocks}}
  {{#if (eq type "image")}}
    {{#unless content.meta.renderedInline}}
      {{image this alt=name variant="medium"}}
    {{/unless}}
  {{/if}}
{{/each}}
```

[Media settings](/reference/media-settings/) gives the output paths and fields available in templates.
