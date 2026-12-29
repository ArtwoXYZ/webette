# Entry dates

**Name**: Entry dates
**Author**: webette
**Version**: 1.0.0
**License**: Apache-2.0

Keep the dates of old posts when moving a journal into webette.

Copy this folder into `_plugins` in your site folder. Enable it by adding
`plugins: ["_plugins/entry-dates/entry-dates.js"]` to `webette.config.ts`,
or use `plugins: { dir: "_plugins" }` to load the whole folder.

Put a file called `created.webt` in a post and write `2022-10-17` in it.
Add `updated.webt` for the latest revision. Each file takes one date,
either a calendar date (midnight UTC) or a time with its time zone, such
as `2024-06-03T19:30:00+02:00`. If both are present the revision cannot
predate the post. A typo stops the build and identifies the file.

Use `{{entry.createdAt}}` and `{{entry.updatedAt}}` in a template. The same
dates control sorting and the sitemap. Remove either file to go back to
that date in the build history. The markers apply to entries, including
those outside collections. They leave the home page and indexes alone.
