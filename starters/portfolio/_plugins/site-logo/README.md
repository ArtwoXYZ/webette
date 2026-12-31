# Site logo

**Name**: Site logo
**Author**: webette
**Version**: 1.0.0
**License**: Apache-2.0

Add `"_plugins/site-logo/site-logo.js"` to the site's plugins. Create
`_logo` next to `webette.config.ts`. Use the same names in every language.

- `symbole.png` goes next to the site title and doubles as the tab icon.
- `logo.png` replaces both in the header. It takes precedence over
  `symbole.png` and leaves the tab free of the previous symbol.
- `icone.png` sets the tab icon independently, even with a text-only header.

Use one file per role. Names are case-insensitive. If several formats are
present, the first one in this list wins — PNG, WebP, JPG, JPEG, SVG.
The plugin ignores links and subfolders. The source folder stays private.
Sharp writes a static PNG for each chosen image under `assets/logo/`.

The template reads `site.headerLogo.url`, `site.headerLogo.alone` and
`site.tabIcon`. Always keep the title in the home link's accessible name.
Show the title as text if the header image is missing or unreadable.
See [Mica's wrapper](../../_templates/wrapper/wrapper.hbs).
