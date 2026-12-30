# A starter is a site in a ZIP

Download a starter from the hub. In the console choose **Folder →
Insert a cartridge…** and select the ZIP. Check the picture and author.
Slide the cartridge down or press **Insert**. Name a new folder and
choose where to save it. **Test**
starts a preview. **Eject** returns to the folder menu and leaves the
current site alone.

Prefer a file manager? Extract the ZIP into a new empty folder. Open
that folder in webette. The console uses the same files either way.
Each starter has a README with a first edit to try. For the travel journal
on webette.org, download [Carnet de voyage](../websites/hub.webette.org/_templates/assets/downloads/starter-carnet.zip).
Its [instructions](../starters/carnet/README.md) and postcards are in French.

## Trying the Mica portfolio

[Mica](../starters/mica/README.md) is a separate example with local plugins.
Download [the project ZIP](https://github.com/ArtwoXYZ/webette/releases/download/nightly/mica-projet.zip)
or run `bun run package:portfolio` to check the pages and links and build
both archives in `dist/portfolio`. Extract `mica-projet.zip` and open its
`Mica` folder with **Folder → Choose a folder…**. Its configuration and
plugins run on your computer. Format 1 cartridges exclude that code, so
Mica stays out of the hub downloads.

Set the site title in **Site settings → Site details**. To replace the
entire header signature, drop `logo.png` in `_logo`. To keep the text,
replace `symbole.svg` with your own symbol or remove it for text alone.
See [Site logo](../starters/mica/_plugins/site-logo/README.md) for tab
icons and image formats.

The second ZIP, `mica-site.zip`, contains the public files for a web host.
The Markdown guides, templates and plugins stay in the editable project.

## Distribution

The source lives in [starters](../starters). The hub serves a copy of
each ZIP from `/assets/downloads/starter-<id>.zip`. The same
[downloads](../websites/hub.webette.org/_templates/assets/downloads)
can be fetched directly from the repository. This keeps them available
without an account, a running website or an app update. Only tagged
releases of the desktop tool belong on the release mirror.

Use `bun run package:hub` after an intended change. Commit the new
files alongside the sources. The script sorts the paths and fixes
the ZIP timestamps. It excludes generated output, logs, hidden files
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
| `webette.config.ts` | Literal settings for the title, language, templates and assets |
| `_templates/wrapper/wrapper.hbs` | Page wrapper |
| `_templates/layout/` | `index.hbs`, `post.hbs`, `not-found.hbs`, `access-forbidden.hbs` |
| `_templates/assets/` | Stylesheets, images and fonts |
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

The configuration must match the literal output of
[`starterConfig`](../packages/app/src/shared/cartridge.ts) for these
two fields. Keep custom code out of the ZIP. The recipient can edit the
site and add plugins after installation.

Limits are 16 MiB compressed, 64 MiB uncompressed and 256 ZIP entries.
Use regular files only, with distinct, portable names up to 96 characters
per component and 220 per path. Use at most 12 components. The accepted
extensions are `.md`, `.txt`, `.webt`, `.hbs`, `.css`, `.woff2`, `.jpg`,
`.jpeg`, `.png`, `.webp`, `.gif`, `.avif`, and `.ico`, plus the exact
manifest and configuration above. Leave out hidden files, `_public`,
`_model` and `_plugins`. Include licences, notices and image credits.
