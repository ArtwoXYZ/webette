# Tags and dates in a theme

## Display tags

`entry.tags` contains the lines from [`tag.webt`](/reference/webette-files/#tag-webt). Inside `{{#each entries}}`, use `tags`.

```hbs
{{#each entry.tags}}
  <span>#{{this}}</span>
{{/each}}
```

**`tag.webt`**

```text
seedlings
kitchen
```

## Generate tag pages

`tags.generatePages` defaults to `true`. The two layouts use reserved names in the theme folder.

| Layout | Data | Default pages |
| --- | --- | --- |
| `layout/tag-index.hbs` | `tags` | `/tag/` and `/collection/tag/` |
| `layout/tag-page.hbs` | `tag`, `entries` | `/tag/seedlings/` and `/collection/tag/seedlings/` |

**`layout/tag-index.hbs`**

```hbs
<h1>{{entry.name}}</h1>
<ul>
  {{#each tags}}
    <li><a href="{{tagRoute this ../collection}}">{{this}}</a></li>
  {{/each}}
</ul>
```

**`layout/tag-page.hbs`**

```hbs
<h1>#{{tag}}</h1>
<ul>
  {{#each entries}}
    <li><a href="{{route}}">{{displayName this}}</a></li>
  {{/each}}
</ul>
```

### Link an entry’s tags

```hbs
{{#each entry.tags}}
  {{#if @root.tagPagesEnabled}}
    <a href="{{tagRoute this}}">#{{this}}</a>
  {{else}}
    <span>#{{this}}</span>
  {{/if}}
{{/each}}
```

`tagRoute` respects [generation settings](/reference/site-configuration/#tags) and distinguishes tags with the same slug. Lists exclude unlisted entries.

## Choose where tag links go

| Call inside `{{#each entry.tags}}` | Destination |
| --- | --- |
| `{{tagRoute this}}` | Current collection if `collectionTag` and scoped links are enabled, otherwise the whole site |
| `{{tagRoute this @root.collection}}` | Specified collection, even when its tag page is disabled |

### Site pages only

Property of `webette.config.ts`.

```ts
"tags": {
  "generatePages": true,
  "pages": { "collectionIndex": false, "collectionTag": false }
}
```

### Collection pages only

```ts
"tags": {
  "generatePages": true,
  "pages": { "siteIndex": false, "siteTag": false }
}
```

Entries outside collections then have no tag pages. This loop displays their tags as plain text.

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

## Set a date

```hbs
<time datetime="{{entry.createdAt}}">{{formatDate entry.createdAt dateStyle="long"}}</time>
```

| Field | Automatic date | [Entry Dates plugin](/features/plugins/#install-a-plugin) file |
| --- | --- | --- |
| `entry.createdAt` | First build | `created.webt` |
| `entry.updatedAt` | Last change | `updated.webt` |

[Date format and time zone](/features/tags-and-dates/#set-a-date) · [`formatDate` options](/reference/template-helpers/#dates-and-calculations)
