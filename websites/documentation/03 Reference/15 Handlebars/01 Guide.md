# Handlebars

## Entry fields

| Data | Entry page | Inside `{{#each entries}}` |
| --- | --- | --- |
| Display title | `{{displayName entry}}` | `{{displayName this}}` |
| Name without number | `{{entry.name}}` | `{{name}}` |
| Folder name | `{{entry.rawName}}` | `{{rawName}}` |
| Summary | `{{entry.description}}` | `{{description}}` |
| Title from `name.webt` only | `{{entry.displayName}}` | `{{this.displayName}}` |
| Address | `{{entry.route}}` | `{{route}}` |
| Slug | `{{entry.slug}}` | `{{slug}}` |
| Creation date | `{{formatDate entry.createdAt}}` | `{{formatDate createdAt}}` |
| Last change | `{{formatDate entry.updatedAt}}` | `{{formatDate updatedAt}}` |
| Draft | `{{#if entry.isDraft}}Draft{{/if}}` | `{{#if isDraft}}Draft{{/if}}` |
| Unlisted | `{{#if entry.isUnlisted}}Unlisted{{/if}}` | Omitted from the index list |
| Block count | `{{entry.blocks.length}}` | `{{blocks.length}}` |

[`displayName`](/reference/template-helpers/#names-and-values) uses `name.webt` or falls back to the name without its number. Missing fields such as `description` without `description.webt` render as empty text.

## Loop over a list `{{# }}` `{{/ }}`

`each` · Entries on a collection index

```hbs
{{#each entries}}
  <a href="{{route}}">{{displayName this}}</a>
{{else}}
  <p>No entries.</p>
{{/each}}
```

### Collections and entries

Home page · `as |collection|` and `as |entry|` name the items in the two loops.

```hbs
{{#each collections as |collection|}}
  <h2><a href="{{collection.route}}">{{displayName collection}}</a></h2>
  {{#each collection.entries as |entry|}}
    <a href="{{entry.route}}">{{displayName entry}}</a>
  {{/each}}
{{/each}}
```

### Entries outside collections

Home page

```hbs
{{#each rootEntries}}
  <a href="{{route}}">{{displayName this}}</a>
{{/each}}
```

### Tags

Entry page

```hbs
{{#each entry.tags}}
  {{this}}{{#unless @last}}, {{/unless}}
{{/each}}
```

### Text and image blocks

Entry or index · `blocks` excludes blocks marked `skipRender`. On an entry page, `entry.blocks` includes all blocks.

```hbs
{{#each blocks}}
  {{#if (eq type "markdown")}}
    {{{content.html}}}
  {{else if (eq type "image")}}
    {{#unless content.meta.renderedInline}}
      {{image this alt=name}}
    {{/unless}}
  {{/if}}
{{/each}}
```

[Audio and video](/developers/media-in-templates/) · [Tag links](/developers/tags-in-templates/) · [Filter entries](/reference/template-helpers/#tags)

## Site and collection

| Data | Expression |
| --- | --- |
| Site title | `{{site.title}}` |
| Site language | `{{site.lang}}` |
| Public site URL, if configured | `{{site.url}}` |
| Current collection title | `{{displayName collection}}` |
| Collection URL | `{{collection.route}}` |
| Collection description | `{{collection.description}}` |

On the home page, use `{{displayName this}}`, `{{route}}` and `{{description}}` inside `{{#each collections}}`.

## Read a value `{{ }}`

In `{{#each entries}}`, `this` is the current entry. Each nested loop changes the [context](/reference/template-context/#read-data-inside-a-loop).

| Inside the entry loop on a collection index | Expression |
| --- | --- |
| Entry address | `{{this.route}}` |
| Parent collection title | `{{displayName ../collection}}` |
| Collection name without a number | `{{../collection.name}}` |
| Site title at any depth | `{{@root.site.title}}` |
| Zero-based position | `{{@index}}` |
| One-based position | `{{add @index 1}}` |
| First item | `{{#if @first}}First{{/if}}` |
| Last item | `{{#if @last}}Last{{/if}}` |

## Choose between two cases

```hbs
{{#if entry.description}}
  <p>{{entry.description}}</p>
{{else}}
  <p>No summary</p>
{{/if}}
```

| Condition | Output |
| --- | --- |
| `{{#if entry.isDraft}}Draft{{/if}}` | Label on a draft |
| `{{#unless entry.description}}No summary{{/unless}}` | Fallback for an empty description |
| `{{#with entry}}{{name}}{{/with}}` | Entry name. Inside `with`, `this` refers to the entry. |

### Pass a result to another helper `( )`

`(eq entry.route "/")` tests for the home page. In the wrapper’s `<title>`, `unless` adds the page title everywhere else.

```hbs
{{#unless (eq entry.route "/")}}
  {{displayName entry}} ·
{{/unless}}
{{site.title}}
```

## Insert a partial `{{> }}`

| Theme file | Call |
| --- | --- |
| `partial/blocks.hbs` with the current context | `{{> blocks}}` |
| `partial/card.hbs` with an entry | `{{> card entry}}` |
| `partial/card.hbs` inside `{{#each entries}}` | `{{> card this}}` |

### Select the partial for the page `{{> ( )}}`

In the [wrapper](/reference/template-context/#wrapper), `lookup` reads the name of the layout selected by webette.

```hbs
<main>{{> (lookup . "layoutName")}}</main>
```

## Insert HTML `{{{ }}}`

| Inside `{{#each blocks}}` | Output |
| --- | --- |
| `{{content.raw}}` | Source text |
| `{{content.html}}` | HTML shown as text, including tags |
| `{{{content.html}}}` | HTML rendered by the browser |

Reserve triple braces for trusted HTML. Keep double braces for names and descriptions.

[Data by page type](/reference/template-context/) · [webette helpers](/reference/template-helpers/) · [Handlebars syntax](https://handlebarsjs.com/guide/)
