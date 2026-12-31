# Change the home page

In [My site](/concept/start/#open-the-sample-cartridge), `/` and `/my-collection/` both use `_templates/layout/index.hbs`. We’ll show just the title, an introduction and a link on the home page, and keep the list of entries on the **My collection** index.

## Change just the text

Edit the first sentence in `index/01 Welcome.md`. In **Test → Website**, open the home page and then **My collection**. Only the home page has changed. If you just wanted to edit the introduction, you’re done.

## Create a layout

Create `_templates/layout/home.hbs`. This [template](/reference/glossary/#template) uses the theme’s [`blocks` partial](/developers/templates/#create-a-partial). The lines in `{{#each collections}}` repeat for each collection of the site.

```hbs
<h1>{{site.title}}</h1>
{{> blocks}}
{{#each collections}}
  <p><a href="{{route}}">Explore · {{displayName this}} →</a></p>
{{/each}}
```

Save the file. The home page looks the same for now because it still uses `index.hbs`.

## Assign the layout to the home page

In `webette.config.ts`, find `"templates": {`. Insert this line immediately below it, including the final comma. If `custom` already exists, add the `root` key to its `index` object.

```ts
custom: { index: { root: "layout/home.hbs" } },
```

Restart **Test** and follow **Explore · My collection →**. The address ends in `/my-collection/` and the list still includes **My entry**. Click the title in the header to go home.

To undo the change, remove the rule you just added. To target one collection or entry, see [layout selection](/reference/template-context/#layout-selection).
