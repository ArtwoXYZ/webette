## Templates

### One footer for every page

The links at the bottom of this page come from [footer.hbs](https://tangled.org/artwo.xyz/webette/blob/main/websites/webette.org/_templates/partial/footer.hbs). We edited that one file to add the manual to the footer of all six pages in English and French.

### A grid for photos, a column for articles

webette uses Handlebars for its HTML templates. In `_templates/layout`, create one template for albums and another for articles. In `webette.config.ts`, choose which template to use for each section. [See how templates fit together](https://doc.webette.org/features/templates-and-layouts/).
