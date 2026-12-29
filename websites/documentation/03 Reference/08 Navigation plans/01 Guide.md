# Navigation plans

Add `navigation.webt` to an entry. Each line beginning with a dash adds an item. Two spaces indent it one level. A heading can group links without leading anywhere itself.

```text
name: At the pier
- title: Letters
  - collection: Posts
    - entry: First light
    - title: Last letter, entry: The return
```

## Fields

- `name` is optional and sets `content.data.name` (first `name:` wins; empty `name:` lines are ignored).
- Optional header lines can configure auto-expansion (must appear before item lines):
  - `mode: collection` expands into a single collection instead of all collections.
  - `collection: current` uses the collection that contains the `navigation.webt` file.
  - `collection: <name>` uses a specific collection name or slug.
  - `hide collections: true|false` hides collection items (entries are promoted to the same level).
  - `hide entries: true|false` hides entry items.
  - `collections link: true|false` toggles links for collection items.
  - `entries link: true|false` toggles links for entry items.
    When a link is disabled, the item exposes `link: false` so templates can render a label instead of an `<a>`.
- Items can declare `title`, `collection`, and/or `entry`.
- `title` is optional; it sets an item's display label.
- Indentation is structural: `0` then `2` spaces per level. Children are nested under `children` in the model.
- `collection` is required for collection items; `entry` items can omit `collection` when indented (they inherit the closest parent collection).
- Values can be names or slugs.
- The order is the order of the file.
- An empty file or one with just `name:` creates the same tree as the automatic menu.
- If `mode: collection` is set and there are no items, webette expands it into a **single** collection (the chosen collection plus its entries).

## Draw the tree

Read the navigation block from the layout. Put this loop where the list should appear.

```hbs
{{#each blocks}}
  {{#if (eq type "navigation")}}
    <nav aria-label="{{content.data.name}}">
      {{> navigation-items items=content.data.items}}
    </nav>
  {{/if}}
{{/each}}
```

Save the following recursive partial in `_templates/partial/navigation-items.hbs`. Use an item's title when it has one. Otherwise, use the display name for its entry or collection.

```hbs
<ul>
  {{#each items}}
    <li>
      {{#if route}}{{#unless (eq link false)}}<a href="{{route}}">{{/unless}}{{/if}}
      {{#if title}}{{title}}{{else if entry}}{{displayName entry}}{{else}}{{displayName collection}}{{/if}}
      {{#if route}}{{#unless (eq link false)}}</a>{{/unless}}{{/if}}
      {{#if children}}{{> navigation-items items=children}}{{/if}}
    </li>
  {{/each}}
</ul>
```

## Generate a menu

If you have a single page called `01 About` and a collection called `02 Notes`, rename them `02 About` and `01 Notes` to put the collection first. The same rule works inside a collection. Automatic menus use a common order for numbered siblings sorted by name in the same direction. If you sort by date, choose different directions or leave every folder unnumbered, pages come first and collections follow. A list you write by hand always keeps its own order.

Call the `menu` helper from a layout with the same partial. An item can carry `isCurrent` for the open page and `isActive` for its branch.

```hbs
{{#menu hideEntries=true}}
  {{> navigation-items items=items}}
{{/menu}}
```

Use `hideCollections`, `hideEntries`, `collectionsLink` and `entriesLink` to choose what appears and what links. `excludeCollections` and `excludeEntries` filter these lists. Leave `includeUnlisted` off for the normal public menu.
