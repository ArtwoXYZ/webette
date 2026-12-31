# Menus and navigation.webt

A [theme](/reference/glossary/#theme) can get links from two places.

With `{{#menu}}` the developer builds the menu from the site folders. With `navigation.webt` the page author can also set the links, order and nesting. Both provide an `items` array that [one partial](#render-links) can display.

To hand-pick links without editing the theme, [write a reading list](/cookbook/make-a-reading-list/#choose-your-links).

## Automatic menu

First create the [partial that renders the links](#render-links). Add this call to the [wrapper](/reference/glossary/#wrapper) to show the menu on every page. If a layout already includes a `{{#menu}}…{{/menu}}` block, remove it to avoid a second menu.

```hbs
{{#menu}}
  {{> navigation-items items=items}}
{{/menu}}
```

The [helper](/reference/glossary/#helper) provides `items`, navigation data (`entry`, `collection`, `current`) and, when present in the menu, `currentCollectionItem`. On each item, `isCurrent` marks the open page and `isActive` its branch.

**Order.** When both entries and collections are [sorted by name](/reference/site-configuration/#sorting) in the same direction, one numbered folder is enough to sort them together at that level.

In ascending order, `01 My collection` comes before `02 My page`. Folders without numbers follow in alphabetical order. Descending order reverses this sequence.

Entries come before collections when none of the folders at that level have numbers, when the sort directions differ or when either group is sorted by date.

## Manual list

Let’s link from **My other entry** back to **My entry**. Both folders belong to **My collection**. If you only have `01 My entry`, create `02 My other entry` next to it with a text block named `01 Text.md`. Both entries should be visible.

Put `navigation.webt` in **02 My other entry**. Check that the theme can [display a navigation block](#display-a-navigation-block).

This menu has a group heading, a link to the collection and another link to the entry. Each link can have a label of its own.

```navigation
name: Reading list
- title: My seedlings
  - collection: My collection
    - title: Prepare the pots, entry: My entry
```

Start at the left margin. A dash starts an item. Two more spaces add a level.

A standalone `title` is a label without a link. `collection` and `entry` accept a name or slug. An entry inherits its closest parent collection. The links follow the order of the lines.

What if you also have **My entry** at the site root? Append `- entry: My entry` at the left margin, below the last line. Without an explicit or inherited collection, webette looks for that entry at the site root.

## Options and filters

An empty file or a name alone generates the automatic site menu. The first non-empty `name:` sets `content.data.name`. Without a name, that field is absent. The template below uses “Navigation” as the accessible name in that case.

For an automatic list limited to the current collection, replace the example above with the following lines.

```navigation
name: In this collection
mode: collection
collection: current
hide collections: true
```

You can replace `current` with `My collection`. Place options before the first item. The helper takes the same options in camelCase. For example, `{{#menu hideEntries=true}}` lists only collections.

| In `navigation.webt` | In `menu` | Effect |
| --- | --- | --- |
| `hide collections: true` | `hideCollections=true` | Promotes entries by one level. |
| `hide entries: true` | `hideEntries=true` | Keeps only collections. |
| `collections link: false` | `collectionsLink=false` | The partial displays collection titles without links. |
| `entries link: false` | `entriesLink=false` | The partial displays entry titles without links. |
| `exclude collections: my-collection` | `excludeCollections="my-collection"` | Omits a collection. Separate multiple slugs with commas. |
| `exclude entries: my-collection/my-entry` | `excludeEntries="my-collection/my-entry"` | Omits this entry. A slug on its own matches across collections. |
| `include drafts: false` | `includeDrafts=false` | Omits drafts from the preview menu. |
| `include unlisted: true` | `includeUnlisted=true` | Includes unlisted entries. Use only in lists meant to show them. |

To try the filters, restore the [manual list](#manual-list) in **My other entry**. Add `unlisted.webt` to **My entry**. The **Prepare the pots** link disappears from the page for **My other entry**, even though you wrote it yourself.

To show the link deliberately, add `include unlisted: true` at the top of `navigation.webt`. This affects the whole plan. Links in Markdown paragraphs are outside these filters.

Remove `unlisted.webt` and the `include unlisted` option after this check.

## Render links

Each item carries a title or a target and can nest other items in `children`. This partial calls itself at each level and respects `link: false`.

**`_templates/partial/navigation-items.hbs`**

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

## Display a navigation block

A block’s number sets its position in the data. The theme decides where it appears on the page.

In `_templates/layout/entry.hbs`, add this loop after `{{> blocks}}`. The course partial renders text and media first. The second loop then renders the menus. Even `01 navigation.webt` will appear after `02 Text.md`.

With the manual list above, open **My other entry** and check that **Prepare the pots** links to `/my-collection/my-entry/`.

```hbs
{{#each blocks}}
  {{#if (eq type "navigation")}}
    <nav aria-label="{{#if content.data.name}}{{content.data.name}}{{else}}Navigation{{/if}}">
      {{> navigation-items items=content.data.items}}
    </nav>
  {{/if}}
{{/each}}
```
