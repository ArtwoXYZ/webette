# menu and navigation.webt

| Menu source | Access to links |
| --- | --- |
| Folder structure | `items` inside `{{#menu}}` |
| `navigation.webt` block in an entry or index | `content.data.items` in the block |

## Automatic menu

In a wrapper or layout, with the [link partial](#render-links).

```hbs
{{#menu}}
  {{> navigation-items items=items}}
{{/menu}}
```

| Field | Value |
| --- | --- |
| `items` | Top-level links |
| `entry`, `collection`, `current` | Navigation context |
| `currentCollectionItem` | Item for the current collection if present in the menu |
| `isCurrent`, `isActive` on an item | Current page, active branch |

**Order** — At each level, webette mixes entries and collections when both [sorts](/reference/site-configuration/#sorting) use names in the same direction and at least one folder has a number. Ascending order puts numbered folders first. Otherwise, webette groups entries ahead of collections.

## Manual list

**`navigation.webt`**

```navigation
name: Menu
- title: Visitor information
  - collection: Info
    - title: Opening hours, entry: Hours
```

| Syntax | Role |
| --- | --- |
| `name:` | Menu name in `content.data.name`. First nonempty value |
| `-` | New item, in line order |
| Two spaces of indentation | One more level |
| `title:` | Target label or group title without a link |
| `collection:` | Collection name or slug |
| `entry:` | Entry name or slug in the nearest parent collection. At the top level, an entry outside collections |

With no list, the file uses the automatic menu. To restrict it to the current collection, use `mode: collection`. A collection name can replace `current`.

```navigation
name: In this collection
mode: collection
collection: current
hide collections: true
```

## Options and filters

Set options above the first item in `navigation.webt` or in a helper call such as `{{#menu hideEntries=true}}`.

| In `navigation.webt` | In `menu` | Effect |
| --- | --- | --- |
| `hide collections: true` | `hideCollections=true` | Promotes entries by one level. |
| `hide entries: true` | `hideEntries=true` | Keeps only collections. |
| `collections link: false` | `collectionsLink=false` | The partial displays collection titles without links. |
| `entries link: false` | `entriesLink=false` | The partial displays entry titles without links. |
| `exclude collections: info` | `excludeCollections="info"` | Omits a collection. Separate multiple slugs with commas. |
| `exclude entries: info/hours` | `excludeEntries="info/hours"` | Omits this entry. A slug on its own matches across collections. |
| `include drafts: false` | `includeDrafts=false` | Omits drafts from the preview menu. |
| `include unlisted: true` | `includeUnlisted=true` | Includes unlisted entries. Use only in lists meant to show them. |

Filters also apply to manual lists. Links written in [Markdown](/features/augmented-markdown/#link-two-pages) are independent of the menu.

## Render links

The partial loops over `items` and nested `children` lists. It respects `link: false` and marks the current page with `aria-current`.

**`partial/navigation-items.hbs`**

```hbs
<ul>
  {{#each items}}
    <li>
      {{#if route}}{{#unless (eq link false)}}
        <a href="{{route}}"{{#if isCurrent}} aria-current="page"{{/if}}>
      {{/unless}}{{/if}}
      {{#if title}}{{title}}{{else if entry}}{{displayName entry}}{{else}}{{displayName collection}}{{/if}}
      {{#if route}}{{#unless (eq link false)}}</a>{{/unless}}{{/if}}
      {{#if children}}{{> navigation-items items=children}}{{/if}}
    </li>
  {{/each}}
</ul>
```

## Render a navigation block

In the entry or index layout, using the same partial. To keep the file’s position among blocks, put the condition in the theme’s block loop.

```hbs
{{#each blocks}}
  {{#if (eq type "navigation")}}
    <nav aria-label="{{#if content.data.name}}{{content.data.name}}{{else}}Navigation{{/if}}">
      {{> navigation-items items=content.data.items}}
    </nav>
  {{/if}}
{{/each}}
```
