# Give a collection a cover image

To display a picture above the list at `/my-collection/`, store it in the collection. The [theme](/reference/glossary/#theme) also needs a place to display the image.

## Prepare the folder

In [My site](/concept/start/#open-the-sample-cartridge), create `_assets` inside `My collection` and place a photo in it. The name starts with an underscore. The picture belongs to the collection. It does not create another entry in the list.

```text
My collection/
├── _assets/
│   └── 01 My cover.jpg
└── 01 My entry/
    └── 01 Text.md
```

## Show the first picture

Open the [index layout](/developers/templates/#share-the-partial-between-layouts) at `_templates/layout/index.hbs`. Add this snippet just **before** `{{#each entries}}`, inside the `{{#if collection}}` condition.

```hbs
{{#with (firstBlockOfType collection.assets "image")}}
  {{image this alt=name variant="medium"}}
{{/with}}
```

The `firstBlockOfType` helper selects the first picture in `collection.assets`. If the folder has none, `{{#with}}` displays nothing.

Check **My collection**, then the entry itself. The cover belongs only to the collection.

`_assets` also accepts sound and video. [Media settings](/reference/media-settings/#images) apply just as in an entry. Keep theme styles and fonts in `_templates/assets`.
