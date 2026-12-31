# Menus and navigation.webt

A theme can get links from two places. With `{{#menu}}` the developer builds the menu from the site folders. With `navigation.webt` the page author can also set the links, order and nesting. Both provide an `items` array that [one partial](#render-links) can display.

To hand-pick links without editing the theme, [write a reading list](/cookbook/make-a-reading-list/#choose-your-links).

## Automatic menu

After creating the partial, put this block in the wrapper for a menu on every page. In [My site](/concept/start/#open-the-sample-cartridge), remove the `{{#menu}}…{{/menu}}` block from the `index.hbs` layout to avoid a second menu on the home page.

```hbs
{{#menu}}
  {{> navigation-items items=items}}
{{/menu}}
```

The helper provides `items`, the current page (`entry`, `collection`, `current`) and, when present in the menu, `currentCollectionItem`. On each item, `isCurrent` marks the open page and `isActive` its branch.

**Order.** With [name sorting](/reference/site-configuration/#sorting) in the same direction, numbered folders on one level share a single order. `01 Articles` comes before `02 My page`. With no numbers, different directions or date sorting, entries come before collections.

## Manual list

In `Articles/01 My article/navigation.webt`, this example creates a group label, a collection link and a nested link to the article under a different title. First [add navigation block support](#display-a-navigation-block) to the course theme.

```text
name: Reading list
- title: My seedlings
  - collection: Articles
    - title: Prepare the pots, entry: My article
```

Start at the left margin. A dash starts an item. Two more spaces add a level. A standalone `title` is a label without a link. `collection` and `entry` accept a name or slug. An entry inherits its closest parent collection. Line order determines the order of the links.

## Options and filters

At the top of the file, the first non-empty `name:` sets `content.data.name`. An empty file or a name alone generates the automatic site menu. For an automatic list limited to the current section, replace the example above with the following lines.

```text
name: In this section
mode: collection
collection: current
hide collections: true
```

You can replace `current` with `Articles`. Place options before the first item. The helper takes options in this form, `{{#menu hideEntries=true}}`.

| In `navigation.webt` | In `menu` | Effect |
| --- | --- | --- |
| `hide collections: true` | `hideCollections=true` | Promotes entries by one level. |
| `hide entries: true` | `hideEntries=true` | Keeps only sections. |
| `collections link: false` | `collectionsLink=false` | Marks collections with `link: false`. |
| `entries link: false` | `entriesLink=false` | Does the same for entries. |
| `exclude collections: articles` | `excludeCollections="articles"` | Omits a section. Separate multiple slugs with commas. |
| `exclude entries: articles/my-article` | `excludeEntries="articles/my-article"` | Omits this entry. A slug on its own matches across sections. |
| `include drafts: false` | `includeDrafts=false` | Omits drafts from the preview menu. |
| `include unlisted: true` | `includeUnlisted=true` | Includes unlisted pages. Use only in lists meant to show them. |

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

In `_templates/layout/post.hbs`, place this loop after `{{> blocks}}`. It handles only `navigation` blocks. With the manual list above, open **My article** and check that **Prepare the pots** links to `/articles/my-article/`.

```hbs
{{#each blocks}}
  {{#if (eq type "navigation")}}
    <nav aria-label="{{content.data.name}}">
      {{> navigation-items items=content.data.items}}
    </nav>
  {{/if}}
{{/each}}
```
