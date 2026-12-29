# Templates and layouts

Your entries supply the words and pictures. A template decides where they appear. You can write, rearrange and remove pages from a starter without editing its templates.

## Open the template folder

In a starter, open `_templates`. The wrapper holds the document around each page. A layout decides how to present an entry, an index or an error. A partial is a piece of a template you want to use more than once.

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

## Try a small change

In the blog starter, open `layout/post.hbs`. Find `{{displayName entry}}` and add a word in front of it. Save the layout while Test is running. Look at two posts. Both titles should change, and the folder names should stay as they were.

## Choose a different layout

Open **Settings → Site settings → Templates** to choose a default layout from the files already in your site. You can also give one page its own layout in `webette.config.ts`.

Use [Template context](/reference/template-context/) to see the fields available on each page. [Template helpers](/reference/template-helpers/) lists the ways to display them.
