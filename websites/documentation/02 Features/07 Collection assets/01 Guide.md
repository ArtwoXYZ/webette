# Collection assets

Inside a collection, make a folder called `_assets`. Add a photograph, a sound or a video to use for the whole collection.

```text
Posts/
├── _assets/
│   └── 01 Sunrise.jpg
└── 01 First light/
    └── 01 Story.md
```

`Sunrise.jpg` belongs to Posts. It does not create another entry. A collection index can use it for a cover. Put the picture inside an entry instead if it belongs in the article itself.

## Show the first picture

```hbs
{{#with (firstBlockOfType collection.assets "image")}}
  {{image this alt=name variant="medium"}}
{{/with}}
```

Collection media uses the same processing as the media in your entries. The template’s own fonts and styles go under `_templates/assets`, separate from the collection.
