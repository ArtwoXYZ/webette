# A starter is a site in a ZIP

Download a starter from the hub. In the console choose **Folder →
Insert a cartridge…** and select the ZIP. Check the picture and author.
Slide the cartridge down or press **Insert**. If it comes with plugins,
read the list. Only accept the cartridge if you trust its source. Its
plugins run on your computer. Name a new folder and choose where to save
it. **Test** starts a preview. **Eject** returns to the folder menu and
leaves the current site alone.

Prefer a file manager? Extract the ZIP into a new empty folder. Open
that folder in webette. This skips the [cartridge check](privacy.md#starter-archives).
Each starter has a README with a first edit to try. For the travel journal
on webette.org, download [Carnet de voyage](../websites/hub.webette.org/_templates/assets/downloads/starter-carnet.zip).
Its [instructions](../starters/carnet/README.md) and postcards are in French.

## Trying the Mica portfolio

[Browse Mica](https://hub.webette.org/assets/portfolio/) and
[get the cartridge](https://hub.webette.org/starters/portfolio/).
The gallery and the download use the [same folder](../starters/portfolio).
Insert it in Webette Nightly, then choose **Settings → Site guide**.
The first page shows how to move a poster to the front of the series
and change the background in one edit.

Set the site title in **Site settings → Site details**. To replace the
entire header signature, drop `logo.png` in `_logo`. To keep the text,
use `symbole.svg` or leave the folder without an image.
See [Site logo](../starters/portfolio/_plugins/site-logo/README.md)
for tab icons and image formats.

From this repository, `bun run package:portfolio` checks the pages and
links and writes two archives to `dist/portfolio`. The editable project
in `mica-projet.zip` is identical to `starter-portfolio.zip`. Only
`mica-site.zip` goes to a web host. The guides, templates and plugins
stay in the editable project.

## Writing a visual novel

[Play The Night Line](https://hub.webette.org/assets/game/) or
[get the cartridge](https://hub.webette.org/starters/game/).
Use the latest Webette Nightly for cartridges with sound. The game has
one address and one folder per scene. Edit a text file in
[`index`](../starters/game/index) and press **M** in **Test** to see
where each choice leads. The [writing guide](../starters/game/README.md)
shows how to add a scene. The [plugin reference](../starters/game/_plugins/visual-novel/README.md)
lists the cues for pictures, video, characters, sound and motion.

Run `bun run package:game` to check the site and write the editable
cartridge and the public copy to `dist/game`. Use `la-ligne-de-nuit-site.zip`
for hosting. Every path is inside the published page, even though the
scene map and the guide stay in the project.

## Show drafts in the preview

When designing a cartridge, put a visible **Draft** label above the entry
title and next to its links in lists and menus. Use the language of the
theme. Keep the title and description visible.

Use `{{#if entry.isDraft}}Draft{{/if}}` on the entry page and
`{{#if isDraft}}Draft{{/if}}` inside `{{#each entries}}`. In a menu,
`entry.isDraft` belongs to the linked entry.

Try adding an empty `draft.webt` to one entry and check both places in
**Test**. Remove the file and both labels should disappear. webette
excludes draft entries from **Build** independently of the theme. A
cartridge ZIP still includes their source files.

## Package a site from a folder

The [cartridge lesson](https://doc.webette.org/developers/cartridge/) walks
through the manifest, picture, site guide and trust prompt. From this
repository, with the site in a separate folder beside it, run these commands.

```sh
bun run scripts/pack-cartridge.ts ../my-site --config
bun run scripts/pack-cartridge.ts ../my-site ../my-site.zip
```

The first command prints an example `webette.config.ts` based on the
manifest. Keep your file if you already have one. The second command
checks the configured paths, plugin headers and archive without running
the site. It writes a new ZIP outside the project. Remove private notes,
settings and drafts from the copy first. Insert the ZIP into a fresh
folder and build the site before sharing it.

## Site configuration

Both formats use `export default` followed by a JSON object and an
optional semicolon in `webette.config.ts`. Use double quotes around keys
and strings. Keep imports, expressions and functions out of this file so
the console can read the settings before you trust the cartridge. This
restriction only applies to the shared ZIP. An ordinary site can use
TypeScript.

Set `site.title` and `site.lang` to the values in the manifest. Choose
the other settings for your site, including image sizes, sorting and
plugin options. Set `templates.root` to the folder containing the theme.
All paths below start in that folder.

| Setting | What to include |
| --- | --- |
| `templates.default.wrapper` | The Handlebars file that wraps the HTML document |
| `templates.default.layout` | The layout for an entry, e.g. `layout/entry.hbs` |
| `templates.default.index` | The layout for an index |
| `templates.default.notFound` and `templates.default.accessForbidden` | The layouts for missing and restricted pages |
| `templates.custom` | Any layouts assigned to specific indexes or entries |
| `templates.assets.dir` | The folder for styles, fonts and other browser assets, if used |

The engine registers the `.hbs` files directly inside `layout/`. Choose
their names. For instance, if `templates.root` is `_theme` and
`templates.default.layout` is `layout/project.hbs`, include
`_theme/layout/project.hbs` in the ZIP. More than one role can reference
the same file. Use relative paths that stay inside the project.

## Distribution

The source lives in [starters](../starters). The hub serves a copy of
each ZIP from `/assets/downloads/starter-<id>.zip`. The same
[downloads](../websites/hub.webette.org/_templates/assets/downloads)
can be fetched directly from the repository. This keeps them available
without an account or a running website.

Use `bun run package:hub` and then `bun run package:showcase` after an
intended change. Commit the new files alongside the sources. The script
sorts the paths and fixes the ZIP timestamps. It excludes generated output, logs, hidden files
and links. Plugin downloads are separate ZIPs with a top-level folder
to put in `_plugins`. They cannot be inserted as starters.

## Format 1

Use the [blog](../starters/blog) as a working example. The root of
the ZIP is the root of a single site, with no enclosing directory.

| File | Purpose |
| --- | --- |
| `_starter/manifest.json` | UTF-8 metadata, up to 4 KiB |
| `_starter/label.png` | Actual preview of the home page. Up to 1600 × 1200 pixels and 1 MiB. The hub and console share this file. |
| `README.md` | Instructions for the first edit and credits |
| `webette.config.ts` | [Site configuration](#site-configuration) |
| Theme folder | The wrapper, layouts and assets referenced by the configuration |
| Other folders | Content to open and edit |

Read the [example manifest](../starters/blog/_starter/manifest.json).
Use the number `1` for `format`, a lowercase slug for `id`, short strings
for `name`, `description`, `author` and `license`, a minimum webette version
in `YYYY.M.patch` form for `webette`, and `_starter/label.png` for both
`label` and `preview`. Use `title` and `lang` for the site's initial
title and language. The name on the label can differ from the title.

For an uncropped picture, use 880 × 580 pixels. The console and the hub
fill the label from the top centre, cropping any excess at the bottom or
sides. Leave the name out of the picture. It appears just underneath.

Use format 1 for a site without plugins. The theme can include browser
scripts (`.js`) under the configured template assets directory. A script
there cannot serve as a build plugin. The recipient can edit the site
and add plugins after installation.

Limits are 16 MiB compressed, 64 MiB uncompressed and 256 ZIP entries.
Use regular files only, with distinct, portable names up to 96 characters
per component and 220 per path. Use at most 12 components. The accepted
extensions are `.md`, `.txt`, `.webt`, `.hbs`, `.css`, `.woff2`, `.jpg`,
`.jpeg`, `.png`, `.webp`, `.gif`, `.avif`, and `.ico`, plus the browser
scripts, manifest and configuration above. Leave out hidden files, `_public`,
`_model` and `_plugins`. Include licences, notices and image credits.

## Format 2 for sites with plugins

Start with the same files and limits as format 1. Set `format` to `2`
and add a non-empty `plugins` array to the
[manifest](../starters/portfolio/_starter/manifest.json). List each plugin
once, in the order it runs. Use lowercase letters, digits and hyphens,
starting with a letter.

In [the configuration](../starters/portfolio/webette.config.ts), use the
same order for `plugins`. For an explicit list of paths, each plugin ID
comes from the module filename. For example, `"_plugins/image-color/image-color.js"`
has the ID `image-color`. With `"plugins": { "dir": "_plugins" }`, use one
subfolder per plugin with one `.js` module inside. List the folder names
in alphabetical order in the manifest.

Put a [README header](https://doc.webette.org/developers/plugin/#describe-the-plugin)
in `README.md` beside each module. You can include `LICENSE.txt` and
`NOTICE.txt` there too. Keep browser scripts in the configured assets
folder, separate from the plugins. The ZIP can also contain
MP4 and WebM video, MP3, WAV, Ogg, FLAC, M4A and AAC audio, and a
`logo.svg`, `symbole.svg` or `icone.svg` in `_logo`.
The console compares the manifest, paths and configuration before showing
the list of plugins. The person inserting the cartridge can accept the
complete project or eject it.

## Optional site guide

Put a short Markdown file for each page in `_guide` and number the files
in reading order. Use a first line like `# Add a picture`, then short
paragraphs separated by blank lines. The console recognises **bold**
text and inline code. HTML, links and image syntax appear as plain text.

For translations, see the [English](../starters/portfolio/_guide/en) and
[French](../starters/portfolio/_guide/fr) pages in Mica. The console
looks for its language first, then the files directly in `_guide`, then
the other language. Keep each version within 32 files and 64 KiB in
total. **Settings → Site guide** appears only when there are pages to
read. These files stay private when you publish from webette.
