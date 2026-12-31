# Render tags and dates

An entry’s [tag.webt file](/reference/webette-files/#tag-webt) supplies a list of words. A template can show the words as they are or turn each tag into a link.

Take the collection `My collection` and its entry `01 My entry`. The examples use `_templates/layout/entry.hbs` for the entry page. If your theme uses a different file, look up its name in [`templates.default.layout`](/reference/site-configuration/#templates-and-assets).

Inside the entry folder, create `tag.webt` with these two lines.

```text
seedlings
kitchen
```

## Show the tags

In `_templates/layout/entry.hbs`, put this loop right after the closing `</h1>` tag.

```hbs
{{#each entry.tags}}
  <span>#{{this}}</span>
{{/each}}
```

In the preview, open **My collection**, then **My entry**. You should see **#seedlings #kitchen** under the heading. If you want plain tags without links, this loop is enough.

## Generate tag pages

Create these two files. The first lists all tags and the second lists the entries with a particular tag.

**`_templates/layout/tag-index.hbs`**

```hbs
<h1>{{entry.name}}</h1>
<ul>
  {{#each tags}}
    <li><a href="{{tagRoute this ../collection}}">{{this}}</a></li>
  {{/each}}
</ul>
```

**`_templates/layout/tag-page.hbs`**

```hbs
<h1>#{{tag}}</h1>
<ul>
  {{#each entries}}
    <li><a href="{{route}}">{{displayName this}}</a></li>
  {{/each}}
</ul>
```

Tag page generation is on by default. If your `webette.config.ts` sets `"generatePages": false` under `tags`, change the value to `true`.

In your entry layout, replace the previous loop with this one.

```hbs
{{#each entry.tags}}
  {{#if @root.tagPagesEnabled}}
    <a href="{{tagRoute this}}">#{{this}}</a>
  {{else}}
    <span>#{{this}}</span>
  {{/if}}
{{/each}}
```

Restart **Test** and click **#seedlings**. You land on `/my-collection/tag/seedlings/`, which lists entries in this collection.

For matches across all collections, open `/tag/seedlings/`. The indexes are at `/my-collection/tag/` and `/tag/`.

`tagRoute` handles similar slugs such as those for `C#` and `C++`. Lists leave out [unlisted entries](/features/draft-ignore-and-unlisted/#share-a-page-by-address). To limit which pages you build, see [tag configuration](/reference/site-configuration/#tags).

## Set a date

The engine records the first build and the last change. To preserve the date of an older entry, [install the dates plugin](/features/plugins/#install-a-plugin).

1. Inside `My collection/01 My entry`, create `created.webt` containing just `2025-03-08`.
2. If you know the revision date, put it in `updated.webt`. You can include a time and offset, as in `2025-03-15T12:30:00+01:00`. The revision cannot predate publication.
3. In `_templates/layout/entry.hbs`, add this line below the heading and rebuild.

```hbs
<time datetime="{{entry.createdAt}}">{{formatDate entry.createdAt dateStyle="long"}}</time>
```

Check the date on the page and the `createdAt` value in [the entry JSON](/reference/model-and-history/#find-entries-and-indexes).

A date with no time means midnight UTC. Depending on the build computer’s time zone, the displayed date may be a day earlier. For a precise local time, include the offset as in the revision example.

Sorting and the sitemap use these dates. Remove the corresponding file to restore the automatic date.
