# Home page layout

| Change | Location |
| --- | --- |
| Home page text or images | [`index/` folder](/features/navigation-and-indexes/) at the site root |
| All index layouts | `templates.default.index` |
| Home page layout only | `templates.custom.index.root` |

## Assign the layout to the home page

Property of `templates` in [`webette.config.ts`](/reference/site-configuration/#templates-and-assets).

```ts
"custom": { "index": { "root": "layout/home.hbs" } },
```

The path starts in `templates.root`. For `"_templates"` the file is `_templates/layout/home.hbs`. When `custom.index.root` is absent, webette uses `default.index`.

## Home page data

| Field | Contents |
| --- | --- |
| `site.title` | Site title |
| `blocks` | Blocks in `index/` |
| `collections` | Listed collections |
| `rootEntries` | Listed entries outside collections |

### Text and links

This layout renders Markdown blocks and links to collections and entries outside collections.

```hbs
<h1>{{site.title}}</h1>
{{#each blocks}}
  {{#if (eq type "markdown")}}{{{content.html}}}{{/if}}
{{/each}}
<ul>
  {{#each collections}}
    <li><a href="{{route}}">{{displayName this}}</a></li>
  {{/each}}
  {{#each rootEntries}}
    <li><a href="{{route}}">{{displayName this}}</a></li>
  {{/each}}
</ul>
```

[Other block types](/developers/media-in-templates/) · [Layout precedence](/reference/template-context/#layout-selection)
