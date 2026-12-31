# Change a title and keep the address

You’ve shared `/my-collection/my-entry/`. Now you want to rename the [entry](/reference/glossary/#entry) “My first seedlings”. Keep the existing folder `My collection/01 My entry` from [My site](/concept/start/#open-the-sample-cartridge) and its name.

## Change the title

Create `name.webt` beside `01 Text.md`. Write the new title on one line in this [.webt file](/reference/glossary/#webt-file).

```text
My first seedlings
```

Under **Test → Website → My collection**, follow **My first seedlings**. You should see the new title on the page and the same address in the browser bar.

You can also put a `name.webt` file in a collection folder.

## Add a description

Create `description.webt` in the same folder. Write a plain text sentence. The sample cartridge shows it below the link in the list.

```text
What I needed to grow three plants on a shelf.
```

## Use both fields in a template

If your theme still shows “My entry”, look for `{{entry.name}}` in the [page layout](/reference/template-context/#entry). Replace the title with this block to show the custom title and add the summary above the body.

```hbs
<h1>{{displayName entry}}</h1>
{{#if entry.description}}
  <p>{{entry.description}}</p>
{{/if}}
```

For a collection, use `{{displayName collection}}`. To change the address too, check [how slugs work](/reference/names-and-addresses/#how-slugs-work) before renaming the folder.
