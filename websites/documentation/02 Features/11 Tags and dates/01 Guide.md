# Tags and dates

Add `tag.webt` inside an entry. Write one tag per line. A post can belong to more than one topic.

```text
photographs
letters
the river
```

A template can read `entry.tags` and show those words as links. With tag pages enabled, readers can follow a tag across collections or inside one section. The tutorial includes working tag layouts in `_templates/layout`.

Unlisted pages stay out of tag lists. Two tags with the same spelling in a URL, such as `C#` and `C++`, get distinct addresses. Use the `tagRoute` helper to link to the right one.

## Show tags in a layout

```hbs
{{#each entry.tags}}
  <span>{{this}}</span>
{{/each}}
```

The five starter sites turn off tag page generation. Add the tag layouts and choose your settings before linking to those pages. Plain labels work without tag pages.

## Keep the date of an old post

webette remembers the first build of an entry and the last time its content changed. Install the [Entry dates plugin](/features/plugins/) if you want to set them yourself.

Save `2026-10-14` in `created.webt` and the date of your revision in `updated.webt`. You can also give a time with its time zone, such as `2026-10-14T18:30:00+02:00`. The revision must be on or after publication.

These dates are available to templates, date sorting and the sitemap. Removing a marker restores the automatic date for that field.
