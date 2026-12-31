# Add a photo

Put an image file inside the [entry](/reference/glossary/#entry) folder. You can give it a place of its own among the blocks or insert it in the middle of a text.

<figure class="example">
  <div class="files"><b>01 My entry</b><span>01 Text.md</span><span class="new">02 Photo.jpg</span></div>
  <div class="paper"><b>My entry</b><span>I’ve set aside a corner of the kitchen for my seedlings.</span><span class="photo" role="img" aria-label="Illustration of three pots by the window"></span></div>
  <figcaption>The theme in this example displays blocks in file order. The photo comes after the text.</figcaption>
</figure>

For a photo that stands on its own, the [theme](/reference/glossary/#theme) chooses the alternative text. **My site** uses the block name. With `02 Three pots by the window.jpg`, screen readers get “Three pots by the window”.

To choose the wording without renaming `02 Photo.jpg`, place the picture in a text block.

## Place the photo in the text

Suppose you’d like the photo to sit between two paragraphs. Keep both files where they are. In `01 Text.md`, add a line starting with `!` where you want the picture.

```md
I’ve set aside a corner of the kitchen for my seedlings.

![Three pots by the window](block: 02 Photo.jpg)

The light comes in first thing in the morning.
```

In brackets, describe what the photo shows for readers who can’t see it. After `block:`, put the image file name, including its number and extension.

## Add a caption

The words in brackets serve as a text alternative to the image. A caption is visible alongside the photo. Replace the image line with this one.

```md
![Three pots by the window](block: 02 Photo.jpg, figure: true, caption: Day 1)
```

`figure: true` groups the photo and caption. A typical theme shows the words after `caption:` below the photo.

<figure class="example">
  <div class="files"><b>01 My entry</b><span class="new">01 Text.md</span><span>02 Photo.jpg</span></div>
  <div class="paper"><b>My entry</b><span>I’ve set aside a corner of the kitchen for my seedlings.</span><span class="photo" role="img" aria-label="Three pots by the window"></span><small>Day 1</small><span>The light comes in first thing in the morning.</span></div>
  <figcaption>The image file hasn’t moved. The text block now specifies where to show the photo and what caption to use.</figcaption>
</figure>

## Choose a size

If your site generates several sizes, you can request a smaller image in the text.

```md
![Three pots by the window](block: 02 Photo.jpg, variant: small, figure: true, caption: Day 1, morning)
```

Here, `variant: small` selects the size and the caption reads “Day 1, morning”. A comma starts a new option only if a word and a colon follow it. To write “Day 1, view: front”, use `caption: Day 1%2C view: front`.

Available sizes depend on the [image settings](/reference/media-settings/#images). The size names are `small`, `medium`, `large` and `default`. If a size is missing, you may get the original.

> [!NOTE]
> Choosing a small image changes what you see. webette can still include the original in the site. If the camera recorded GPS coordinates you want to keep private, [remove them from the photo you use on the site](/reference/media-settings/#explain-an-unexpected-result) before publishing.

## If the photo appears twice

If the photo appears between the paragraphs **and** after the text, the theme is rendering every block, including those you already placed in the text. The fix belongs in the [template that displays images](/developers/media-in-templates/#show-a-photo-once).
