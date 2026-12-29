The picture in this paragraph is a separate file beside the text. You can put it between two sentences and keep a single copy in the folder.

![A Japanese postcard from the 1960s](block: 01 1960's Japanese Postcard.jpg, variant: medium)

## Move the card

Open `01 Playground/06 Insert an image inline/02 inline.md`. Find the line beginning with `![` below the opening paragraph. Cut it and paste it at the very end. Save the file. The postcard moves with that line.

## Give it a caption

Replace the same line with this version.

```md
![Japanese postcard](block: 01 1960's Japanese Postcard.jpg, variant: small, figure: true, caption: A card from the 1960s)
```

The text between the brackets describes the image. The caption is printed below it. Change `small` back to `medium` to request a larger copy.

[Read about image sizes](https://tangled.org/artwo.xyz/webette/blob/dev/websites/documentation/03%20Reference/09%20Media%20settings/01%20Guide.md)
