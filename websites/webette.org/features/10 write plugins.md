## Write plugins

### A folder, a script, a README

A plugin is a small folder in `_plugins`: one JavaScript file, and a README giving its name, version, author and license. It can step in at each stage of a build: when the folder is read, when its files are understood, before pages are written.

### Change content, add pages

Plugins can rework blocks and pages, add helpers to templates, like the table of contents of the tutorial site, or generate whole new pages.

### Safe by design

A plugin declares the files it writes, so webette keeps them and cleans up the rest.
