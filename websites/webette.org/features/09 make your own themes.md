## Make your own themes

### Templates in plain HTML

A theme is a few Handlebars templates in `_templates`: one wrapper around every page, a layout per kind of page, and partials for the parts they share.

### Helpers for the hard parts

Ready-made helpers place images in the right size, write dates ("3 days ago"), list pages by tag, build menus and link to any page by name.

### A layout for any page

Give one page, a section's index or the 404 page a layout of its own, in `webette.config.ts`.

### Share it as a folder

A theme is just a site folder with its templates, styles and sample content. Zip it, and someone else can start from it.
