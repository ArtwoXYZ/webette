# Give a collection a cover image

To display a picture above the list at `/my-collection/`, store it in the collection. The [theme](/reference/glossary/#theme) also needs a place to display the image.

## Prepare the folder

Inside the collection, create an `_assets` folder and put a photo in it. This reserved name tells webette to put the picture in `collection.assets`. The `entries` list still contains just the collection’s entries.

<figure class="example">
  <div class="files"><b>My collection</b><span class="folder new">_assets</span><span class="inside">01 Three pots by the window.jpg</span><span class="folder">01 My entry</span></div>
  <div class="paper"><b>My collection</b><span class="photo" role="img" aria-label="Three pots by the window"></span><span class="sample-link">My entry</span></div>
  <figcaption>The cover belongs to the collection. The index layout places it between the title and the list.</figcaption>
</figure>

## Show the first picture

Open the [index layout](/developers/templates/#share-the-partial-between-layouts) at `_templates/layout/index.hbs`. Add this snippet just **before** `{{#each entries}}`, inside the `{{#if collection}}` condition.

```hbs
{{#with (firstBlockOfType collection.assets "image")}}
  {{image this alt=name variant="medium"}}
{{/with}}
```

The `firstBlockOfType` helper selects the first picture in `collection.assets`. If the folder has none, `{{#with}}` displays nothing.

`alt=name` uses the block name without the number or extension. The file `01 Three pots by the window.jpg` supplies “Three pots by the window” as alternative text.

Check **My collection**, then the entry itself. The cover belongs only to the collection.

`_assets` also accepts sound and video. [Media settings](/reference/media-settings/#images) apply just as in an entry. Keep theme styles and fonts in `_templates/assets`.
