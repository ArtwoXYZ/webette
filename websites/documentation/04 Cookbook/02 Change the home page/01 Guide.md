# Change the home page

The home page and collection indexes can share a [layout](/reference/glossary/#layout). Editing that file affects several pages at once.

Imagine a home page with a welcome message and a link to **My collection**. The collection has one entry, **My entry**.

The welcome message comes from a block in the `index` folder. Both indexes use the [layout](/developers/templates/#share-the-partial-between-layouts) `_templates/layout/index.hbs`. If your theme uses a different name, look it up in `templates.default.index`.

## Change just the text

In the `index` folder at the root of your site, edit the block containing your welcome message, here `01 Welcome.md`. Open the preview with **Test → Website**.

The home page shows your new text. The index of **My collection** stays the same. If all you want to change is the text, you’re done.

## Create a layout

To give the home page its own layout, create `_templates/layout/home.hbs`. The lines inside `{{#each collections}}` repeat for each collection on the site.

In this example, `{{> blocks}}` displays the welcome message. If your theme has no [`blocks` partial](/developers/templates/#create-a-partial), replace that line with the code that renders blocks in your current layout.

```hbs
<h1>{{site.title}}</h1>
{{> blocks}}
{{#each collections}}
  <p><a href="{{route}}">Explore · {{displayName this}} →</a></p>
{{/each}}
{{#each rootEntries}}
  <p><a href="{{route}}">{{displayName this}}</a></p>
{{/each}}
```

The second loop keeps links to top-level entries such as a contact page. If there are none, it displays nothing. This layout lists the collections first, followed by the standalone entries.

Save the file. The home page looks the same for now because it still uses `index.hbs`.

## Assign the layout to the home page

In `webette.config.ts`, the `templates.custom.index.root` rule targets only the home page. If `templates` has no `custom` key yet, insert this line at the start of the `templates` object, before its other fields.

```ts
"custom": { "index": { "root": "layout/home.hbs" } },
```

If `custom` already has a rule, keep it. Add `"index": { "root": "layout/home.hbs" }` inside `custom`. If `index` already exists too, add only `"root": "layout/home.hbs"` inside `index`. Separate fields with commas. For a [cartridge](/reference/cartridge-format/), keep the double quotes and leave off the comma after the last field.

Restart **Test** and follow **Explore · My collection →**. The address ends in `/my-collection/` and the list still includes **My entry**. Go back to the home page to check the new link text.

To undo the change, remove the rule you just added. To target one collection or entry, see [layout selection](/reference/template-context/#layout-selection).
