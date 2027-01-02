# Which template to edit

[`templates.root`](/reference/site-configuration/#templates-and-assets) sets the theme folder. Paths to `.hbs` [templates](/reference/glossary/#template) are relative to that folder.

## Find the right template

| Element to change | Where to look in the theme |
| --- | --- |
| Header, footer, browser tab title | Shared [wrapper](/reference/template-context/#wrapper), `templates.default.wrapper` |
| Entry page | Entry [layout](/reference/glossary/#layout), `templates.default.layout` |
| Home page and entry lists | Index layout, `templates.default.index` |
| Home page only | [Home page layout](/cookbook/change-the-home-page/), `templates.custom.index.root` |
| One collection or entry | [Rules in `templates.custom`](/reference/template-context/#layout-selection) |
| Repeated element such as an audio player | [Partial](/reference/glossary/#partial) called by a layout, in `partial/` |
| Colors, fonts, scripts | [Theme assets](/themes/theme-assets/), `templates.assets.dir` |

| Path or call | File with `templates.root = "_templates"` |
| --- | --- |
| `templates.default.layout = "layout/entry.hbs"` | `_templates/layout/entry.hbs` |
| `{{> blocks}}` | `_templates/partial/blocks.hbs` |

## Title and description

Entry layout

```hbs
<h1>{{displayName entry}}</h1>
{{#if entry.description}}
  <p>{{entry.description}}</p>
{{/if}}
```

[`displayName`](/reference/template-helpers/#names-and-values) · `name.webt` or folder name without a number. [Expressions inside a loop](/reference/handlebars/#entry-fields)

## Draft label

In a cartridge, place this label by the entry title. It appears during **Test**. **Build** excludes [drafts](/features/draft-ignore-and-unlisted/).

```hbs
{{#if entry.isDraft}}<strong>Draft</strong>{{/if}}
```

Inside `{{#each entries}}` · `{{#if isDraft}}Draft{{/if}}`
