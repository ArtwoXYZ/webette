# Edit a theme

In [My site](/concept/start/#open-the-sample-cartridge), every page shares the same header. Only article pages link back to **Articles**. That difference is a clue to which file to edit.

## Find the right template

Open `_templates`. A **template** is a `.hbs` file that webette fills with site data. Together these files, the CSS and other assets make up the theme.

```text
_templates/
├── wrapper/wrapper.hbs
├── layout/
│   ├── index.hbs
│   ├── post.hbs
│   ├── not-found.hbs
│   └── access-forbidden.hbs
├── partial/blocks.hbs
└── assets/style.css
```

| I want to change… | File in this theme |
| --- | --- |
| The header on every page | `wrapper/wrapper.hbs`, the shared **wrapper** |
| The article list or home page | `layout/index.hbs`, the **layout** for indexes |
| The article heading and back link | `layout/post.hbs`, also used for top-level pages |
| The audio player wherever it appears | `partial/blocks.hbs`, a **partial** both layouts reuse |
| The link color | `assets/style.css`, the stylesheet |

## Change article headings

In `_templates/layout/post.hbs`, replace `<h1>{{displayName entry}}</h1>` with this line.

```hbs
<h1>{{#if collection}}Article · {{/if}}{{displayName entry}}</h1>
```

Open **My article** in **Test → Website**. The heading now reads **Article · My article**. The prefix applies to pages in collections. If you added [My page](/concept/everything-is-a-folder/#create-my-page) at the top level, its title stays the same. The text between braces is Handlebars, the template language.

## Change the link color

In `_templates/assets/style.css`, replace `--accent: #ad3926;` with `--accent: #275b92;`. Save and check the **Articles** link on the home page. Other links that use the same color have changed too.

To switch to a different file already in the site, open [Settings → Site settings → Templates](/reference/site-settings/#page-layout). To go further, [give the home page its own layout](/cookbook/change-the-home-page/#create-a-layout) or [create your own theme](/developers/templates/#create-a-partial).
