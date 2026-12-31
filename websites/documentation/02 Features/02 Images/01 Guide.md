# Add a photo

In the [My site cartridge](/concept/start/#open-the-sample-cartridge), copy a JPEG photo into `My collection/01 My entry`. For this example, name it `02 Photo.jpg`.

The photo becomes the second [block](/reference/glossary/#block) in the entry. Under **Test → Website → My collection → My entry**, it appears after the text in `01 Text.md`.

## Place the photo in the text

In `01 Text.md` add the line beginning with `!` where you want the photo. The brackets contain a description for readers who can’t see the photo. Replace it with a description of yours.

```md
I’ve saved a corner of the kitchen for my seedlings.

![Three pots by the window](block: 02 Photo.jpg)

## Supplies
```

The photo should now appear once, before “Supplies”. Use the file name including its number and extension.

## Add a caption

Replace the image line with this one. `figure: true` groups the photo and its caption. The description in brackets remains the alternative text.

```md
![Three pots by the window](block: 02 Photo.jpg, figure: true, caption: Day 1)
```

## Choose a size

Add `variant: small`, `medium`, `large` or `default` inside the parentheses, after a comma following the file name. If a variant is missing, the site may show the original.

To generate variants, add this property alongside `site` in `webette.config.ts` or update the existing `images` property. [Image settings](/reference/media-settings/#images) list the sizes and formats.

```ts
images: {
  requiresImageEngine: true,
  format: "webp",
  quality: 80,
},
```

## If the photo appears twice

The template needs to check whether Markdown has placed the image already. In [the blocks partial](/developers/templates/#create-a-partial), the condition on `content.meta.renderedInline` prevents a second appearance.

Here is the full loop for a layout that only displays pictures.

```hbs
{{#each blocks}}
  {{#if (eq type "image")}}
    {{#unless content.meta.renderedInline}}
      {{image this alt=name variant="medium"}}
    {{/unless}}
  {{/if}}
{{/each}}
```
