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

For these pages the engine requests two [partials](/reference/glossary/#partial) by name, `tag-index` and `tag-page`. Keep these file names. You don’t need to add paths to `templates.default`.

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

Say an entry has the tags `C#` and `C++`. If those are the only tags on the site, their local links end in `/tag/c/` and `/tag/c-2/`. Sorting the labels puts `C#` first. Keep using `tagRoute` to build the links since another tag can change the assignment.

Lists leave out [unlisted entries](/features/draft-ignore-and-unlisted/#share-a-page-by-address). To limit which pages you build, see [tag configuration](/reference/site-configuration/#tags).

## Choose where tag links go

By default, `{{tagRoute this}}` points to the tag page in the current collection. To bring results from the whole site together, keep only the global pages. In `webette.config.ts`, replace the course’s `tags` field with this one.

```ts
"tags": {
  "generatePages": true,
  "pages": { "collectionIndex": false, "collectionTag": false }
}
```

The **#seedlings** link now points to `/tag/seedlings/`. Turning off `collectionTag` changes the implicit destination too. In contrast, `{{tagRoute this ../collection}}` explicitly requests a local address when given a collection.

### Keep only the pages in each collection

If you prefer local pages, replace the `tags` field with this one.

```ts
"tags": {
  "generatePages": true,
  "pages": { "siteIndex": false, "siteTag": false }
}
```

A top-level entry has no collection, so its tags now have no destination. In the layout loop, `@root.tagPagesEnabled` tells you whether tag pages are enabled for this entry. Also check for `@root.collection` before creating the link.

```hbs
{{#each entry.tags}}
  {{#unless @root.tagPagesEnabled}}
    <span>#{{this}}</span>
  {{else if @root.collection}}
    <a href="{{tagRoute this @root.collection}}">#{{this}}</a>
  {{else}}
    <span>#{{this}}</span>
  {{/unless}}
{{/each}}
```

With these settings, **#seedlings** opens `/my-collection/tag/seedlings/` from **My entry**. On a top-level entry, the same tag appears as plain text.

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
