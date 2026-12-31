# Give a section a cover image

To display a picture above the list at `/articles/`, store it in the collection. The theme also needs a place to display the image.

## Prepare the folder

In [My site](/concept/start/#open-the-sample-cartridge), create `_assets` inside `Articles` and place a photo in it. The name starts with an underscore. The picture creates no page and the section retains its list.

```text
Articles/
├── _assets/
│   └── 01 My cover.jpg
└── 01 My article/
    └── 01 Text.md
```

## Show the first picture

Open the [index layout](/developers/templates/#share-the-partial-between-layouts) at `_templates/layout/index.hbs`. Add this snippet just **before** `{{#each entries}}`, inside the `{{#if collection}}` condition.

```hbs
{{#with (firstBlockOfType collection.assets "image")}}
  {{image this alt=name variant="medium"}}
{{/with}}
```

The `firstBlockOfType` helper selects the first picture in `collection.assets`. If the folder has none, `{{#with}}` displays nothing. Check **Articles**, then the article itself. The cover belongs only to the section.

`_assets` also accepts sound and video. [Media settings](/reference/media-settings/#images) apply just as in an entry. Keep theme styles and fonts in `_templates/assets`.
