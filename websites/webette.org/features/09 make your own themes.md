## Designing a theme

### One header for the whole site

Templates are HTML files written with Handlebars in `_templates`. Put the title and menu in a shared partial. Edit it once and every page that uses it gets the change.

### A layout for photographs

Use a grid for albums and a single column for stories. The file `webette.config.ts` tells webette which layout to use for a page or collection.

### Helpers

Built-in template helpers can format a date, pick an image size or look up a page by name.

### A cartridge to share

Put templates, styles and a few sample pages together in one site folder. A cartridge is a ZIP containing a starter site and its label. Open it with **Folder**, then **Insert a cartridge**.
