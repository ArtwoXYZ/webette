## Tell webette where to find the templates

A **[template](/reference/glossary/#template)** describes how to display site content in HTML. The template that arranges the content of a particular type of page is its [layout](/reference/glossary/#layout).

In `my-site`, create a folder called `_templates` next to `index` and `My collection`. Inside it, create two folders called `layout` and `wrapper`.

Go back to `my-site` and create the configuration file `webette.config.ts`.

**`webette.config.ts`**

```ts
export default {
  "site": {
    "title": "My site",
    "lang": "en"
  },
  "templates": {
    "root": "_templates",
    "assets": {
      "dir": "assets",
      "publicBase": "/assets"
    },
    "default": {
      "wrapper": "wrapper/wrapper.hbs",
      "layout": "layout/entry.hbs",
      "index": "layout/index.hbs",
      "notFound": "layout/not-found.hbs",
      "accessForbidden": "layout/access-forbidden.hbs"
    }
  },
  "tags": {
    "generatePages": false
  }
};
```

You’ve given the site a title, **My site**, and chosen `_templates` as the folder for the templates. That’s the value of `templates.root`.

All five paths in `templates.default` start in this folder. For example, `"layout": "layout/entry.hbs"` tells webette where to find the layout for entries. Now you’ll create these five files.

## Read a line of Handlebars

A `.hbs` file mixes HTML with [Handlebars expressions](/reference/handlebars/). webette supplies the data for the page. Handlebars replaces each expression in double braces with its value.

To display the site title in a link to the home page, use `{{site.title}}` to read it from the configuration.

| In the template | In the HTML |
| --- | --- |
| `<a href="/">{{site.title}}</a>` | `<a href="/">My site</a>` |

The dot in `site.title` tells Handlebars to look up the `title` field of `site`. In the same way, `site.lang` gives you `en`. webette includes Handlebars.

## Render the indexes and the entry

### Show the title and blocks of an entry

In `_templates/layout`, create `entry.hbs`. This layout receives the entry as `entry` and the list of its blocks as `blocks`.

- `{{displayName entry}}` calls a [helper](/reference/glossary/#helper), a function provided by webette. Here it gives you the title **My entry** without the number.
- `{{#each blocks}}` starts a [loop](/reference/handlebars/#loop-over-a-list). Handlebars repeats the lines between it and `{{/each}}` once for each block.
- Inside the loop, `content.html` holds the text webette converted to HTML. Triple braces keep the tags intact.

**`_templates/layout/entry.hbs`**

```hbs
<h1>{{displayName entry}}</h1>
{{#each blocks}}
  {{{content.html}}}
{{/each}}
```

For example, `**three pots**` becomes `<strong class="webt-md">three pots</strong>`. Double braces would show the tags on the page. [Save triple braces for trusted HTML](/reference/handlebars/#insert-html).

### Tell the two indexes apart

The two indexes will share a layout called `index.hbs`. A [condition](/reference/handlebars/#choose-between-two-cases), `{{#if collection}}`, tells them apart.

- On the collection index, `collection` holds **My collection**. Show its title and list its entries.
- On the home page, the part after `{{else}}` takes over. Show the site title and list the collections.

Between the heading and the list, the loop over `blocks` displays the welcome message on the home page. The index of **My collection** has no blocks.

### Create a link for each entry

On the index of **My collection**, the `{{#each entries}}` loop creates a link for each entry. On the home page, `{{#each collections}}` does the same for collections.

Create `index.hbs` next to `entry.hbs`. Here’s the complete file.

**`_templates/layout/index.hbs`**

```hbs
<h1>
  {{#if collection}}
    {{displayName collection}}
  {{else}}
    {{site.title}}
  {{/if}}
</h1>
{{#each blocks}}
  {{{content.html}}}
{{/each}}
<ul>
  {{#if collection}}
    {{#each entries}}
      <li><a href="{{route}}">{{displayName this}}</a></li>
    {{/each}}
  {{else}}
    {{#each collections}}
      <li><a href="{{route}}">{{displayName this}}</a></li>
    {{/each}}
  {{/if}}
</ul>
```

Inside the loop over `entries`, `this` refers to the current entry. `{{route}}` gives you its address and `{{displayName this}}` its title. So far you have one entry, so the loop will produce a single link.

```html
<li><a href="/my-collection/my-entry/">My entry</a></li>
```

## Write the shared HTML

The two layouts describe what changes from page to page. The **[wrapper](/reference/glossary/#wrapper)** holds the HTML they share. This is where you’ll add the link to the home page.

### Insert the right layout

In Handlebars, `>` inserts another template, called a [partial](/reference/glossary/#partial). Writing `{{> entry}}` would always insert `entry.hbs`. We also need a way to insert `index.hbs`.

For each page, webette supplies the name of the layout in `layoutName`. The expression `{{> (lookup . "layoutName")}}` looks up this name in the current page data (`.`), then inserts [the matching template](/reference/handlebars/#insert-a-partial).

### Give the browser tab a title

On the home page the tab should say **My site**. On the entry page we want **My entry · My site**.

In `{{#unless (eq entry.route "/")}}`, the `eq` helper checks whether the address is `/`. If the answer is no, `unless` displays the part up to `{{/unless}}`. This leaves just the site title on the home page.

### Put the wrapper together

Create `wrapper.hbs` in `_templates/wrapper`. It includes the tab title, the link home and the layout inside `<main>`. At the end, `{{{liveReloadScript}}}` lets webette refresh the preview when you save a file.

**`_templates/wrapper/wrapper.hbs`**

```hbs
<!doctype html>
<html lang="{{site.lang}}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>
    {{#unless (eq entry.route "/")}}
      {{displayName entry}} ·
    {{/unless}}
    {{site.title}}
  </title>
</head>
<body>
  <a href="/">{{site.title}}</a>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

## Cover the error pages

In `_templates/layout`, add the last two files listed in the configuration. The first is for a missing page. The second appears when webette hides the list of files in a folder.

**`_templates/layout/not-found.hbs`**

```hbs
<h1>Page not found</h1>
```

**`_templates/layout/access-forbidden.hbs`**

```hbs
<h1>Access denied</h1>
```
