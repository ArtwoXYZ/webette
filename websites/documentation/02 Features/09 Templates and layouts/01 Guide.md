# Edit a theme

In [My site](/concept/start/#open-the-sample-cartridge), open **My collection**, then **My entry**. The header stays in place. A back link appears above the entry title. The header and the link come from different templates.

## Find the right template

Open `_templates`. A [template](/reference/glossary/#template) is a `.hbs` file that webette fills with site data. Together these files, the CSS and other assets make up the [theme](/reference/glossary/#theme).

```text
_templates/
├── wrapper/wrapper.hbs
├── layout/
│   ├── index.hbs
│   ├── entry.hbs
│   ├── not-found.hbs
│   └── access-forbidden.hbs
├── partial/blocks.hbs
└── assets/style.css
```

| I want to change… | File in this theme |
| --- | --- |
| The header on every page | `wrapper/wrapper.hbs`, the shared [wrapper](/reference/glossary/#wrapper) |
| The entry list or home page | `layout/index.hbs`, the [layout](/reference/glossary/#layout) for indexes |
| The entry heading and back link | `layout/entry.hbs`, also used for top-level entries |
| The audio player wherever it appears | `partial/blocks.hbs`, a [partial](/reference/glossary/#partial) both layouts reuse |
| The link color | `assets/style.css`, the stylesheet |

## Add the collection name to an entry heading

We want to show the collection name before the entry title whenever the entry belongs to one. The [Handlebars condition](/reference/handlebars/#choose-between-two-cases) `{{#if collection}}` does that. It ends at `{{/if}}`.

In `_templates/layout/entry.hbs`, replace `<h1>{{displayName entry}}</h1>` with this snippet.

```hbs
<h1>
  {{#if collection}}{{displayName collection}} · {{/if}}
  {{displayName entry}}
</h1>
```

Open **My entry** in **Test → Website**. The heading now reads **My collection · My entry**.

If you created [My page](/concept/everything-is-a-folder/#create-my-page), open it too. This entry sits outside a collection, so its heading still reads **My page**.

## Change the link color

In `_templates/assets/style.css`, replace `--accent: #ad3926;` with `--accent: #275b92;`.

Save and check the **My collection** link on the home page. Other links that use the same color have changed too.

To switch to a different file already in the site, open [Settings → Site settings → Templates](/reference/site-settings/#page-layout). To go further, [give the home page its own layout](/cookbook/change-the-home-page/#create-a-layout) or [create your own theme](/developers/templates/#create-a-partial).
