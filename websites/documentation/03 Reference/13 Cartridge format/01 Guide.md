# Cartridge format

A [cartridge](/reference/glossary/#cartridge) is a ZIP of the site’s source files. `webette.config.ts` is at the archive root.

> [!WARNING]
> The ZIP can include drafts and unlisted entries. Remove private content from the copy you share.

## Choose a format

| Manifest | Plugins | Example |
| --- | --- | --- |
| `"format": 1` | None. Omit `plugins` from the manifest. | [ZIP · no plugins](/assets/downloads/my-site.zip) |
| `"format": 2` | Required, non-empty `plugins` array with unique IDs. | [ZIP · with a plugin](/assets/downloads/my-site-plugin.zip) |

Each time you insert a format 2 cartridge, the app requests approval for all plugins together. [Distribute a standalone plugin](/reference/write-a-plugin/#distribute-a-plugin).

### Share a site without plugins

Browser JavaScript works in either format. A [theme search](/cookbook/search-articles/) can read `webette.json` in format 1 with `site.publicModel` set to `true`.

To share the sources of a site with audio or video and no plugins, use an ordinary archive or [Git](/cookbook/open-from-git/). Cartridge restrictions do not apply when [publishing the site](/cookbook/publishing/).

## Files to include

| Required | ZIP path |
| --- | --- |
| Project overview | `README.md` |
| [Configuration](#site-configuration) | `webette.config.ts` |
| [Manifest](#manifest) | `_starter/manifest.json` |
| Label | `_starter/label.png` |
| Theme and declared icons | Paths in `templates` and `site.icons.source` |
| Format 2 plugins | Each declared `.js` module and its `README.md` |

### Allowed file types

| Format | Additional files |
| --- | --- |
| 1 and 2 | `.md`, `.txt`, `.webt`, `.hbs`, `.css`, `.woff2`, `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.avif`, `.ico` |
| 1 and 2 | `.js` for the browser under `templates.assets.dir` |
| 2 | `.mp4`, `.webm`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a`, `.aac` |
| 2 | `_logo/icone.svg`, `_logo/logo.svg`, `_logo/symbole.svg` |
| 2 | `LICENSE.txt` and `NOTICE.txt` in the plugin folder |

## Manifest

`_starter/manifest.json` · UTF-8 · 4 096 bytes maximum · [Full example](/developers/cartridge/#describe-the-cartridge)

All fields are required except `plugins`, which depends on the format. Strings must be non-empty and contain no control characters.

| Field | Value | Max. characters |
| --- | --- | --- |
| `format` | Integer `1` or `2` | — |
| `id` | `^[a-z][a-z0-9-]*$` | 48 |
| `name` | Cartridge name | 60 |
| `description` | Cartridge description | 230 |
| `author` | Author | 80 |
| `license` | License | 60 |
| `webette` | Minimum engine version, e.g. `2026.10.0` | 20 |
| `title` | Site title | 100 |
| `lang` | Language code, e.g. `en` or `en-GB` | 32 |
| `label`, `preview` | `_starter/label.png` for both fields | — |
| `plugins` | Format 2. Array of IDs matching the `id` rule. | 48 per ID |

Engine version · [`--version`](/reference/command-line/#help-and-diagnostics) gives the three numbers to use, without the `v`. The app rejects cartridges that require a newer engine.

Label · PNG up to 1 MiB and 1600 × 1200 px. Recommended size is 880 × 580 px. The app displays the top of the image, centered horizontally.

## Site configuration

`webette.config.ts` · `export default` followed by a JSON object. Use double quotes for keys and strings. Imports, expressions and functions are unsupported. The app reads this file without executing it.

| Key | Rule |
| --- | --- |
| `site.title`, `site.lang` | Must match `title` and `lang` in the manifest |
| `templates.root` | Theme folder inside the site. Template paths are relative to this folder. |
| `templates.default.wrapper` | Theme `.hbs` file |
| `templates.default` | `layout`, `index`, `notFound`, `accessForbidden` → `.hbs` files directly inside `layout/` |
| `templates.custom` | Same rule for every [custom layout](/reference/template-context/#layout-selection) |
| `plugins` | Same IDs in the same order as the manifest |

`templates.root = "_theme"` + `templates.default.layout = "layout/article.hbs"` → `_theme/layout/article.hbs`

### Plugin IDs

| `webette.config.ts` | Manifest ID | Order |
| --- | --- | --- |
| `"plugins": ["_plugins/rss/rss.js"]` | `rss` · file name without `.js` | List order |
| `"plugins": { "dir": "_plugins" }` | Subfolder name, one `.js` module per folder | Alphabetical |

During a build, the engine uses the exported `pluginId` first to read [`pluginConfig`](/plugins/plugin-settings/). Use the same ID in the module and manifest.

### Transfer console settings

A cartridge cannot include [`webette.settings.json`](/reference/site-settings/). In a copy of the site, transfer the values you want to share to `webette.config.ts`, then remove `webette.settings.json` from the copy.

| In `webette.settings.json` | In `webette.config.ts` |
| --- | --- |
| `site`, `images`, `markdown` | Same key in the same section. Keep `site.title` and `site.lang` consistent with the manifest |
| `templates.layout` | `templates.default.layout` |
| `templates.index` | `templates.default.index` |
| `build`, `serve` | Local build and preview settings. Leave them out of the cartridge |

## Create the ZIP

From the [webette repository](/developers/first-site/#install-the-engine) root, supply the site folder and a new ZIP path outside it.

```sh
bun run scripts/pack-cartridge.ts "/path/to/site" "/path/to/site.zip"
```

The script checks files before writing the ZIP. It skips `_public`, names starting with a dot and `.log` files.

### Print a sample configuration

```sh
bun run scripts/pack-cartridge.ts "/path/to/site" --config
```

`--config` prints an example based on the manifest and leaves files untouched. Adjust the paths to match the theme.

## Site guide

| App language | First folder that supplies pages |
| --- | --- |
| Français | `_guide/fr` → `_guide` → `_guide/en` |
| English | `_guide/en` → `_guide` → `_guide/fr` |

- First 32 visible `.md` files in name order.
- 64 KiB total. Pages larger than the space left are skipped.
- First-line `#` heading or file name as a fallback. [Guide example](/developers/cartridge/#guide-the-first-edit).

## Rejected ZIP

| Check | Limit or fix |
| --- | --- |
| Size | 16 MiB compressed, 64 MiB uncompressed |
| Item count | 256, including ZIP folders |
| Paths | 220 characters, 12 components of up to 96 characters. [Portable names](/reference/names-and-addresses/#portable-names). |
| Duplicates | Case and equivalent Unicode spellings do not distinguish paths. |
| **File missing from the cartridge** | Check the ZIP root, configured path and capitalization. |
| **Empty file in the cartridge** | Restore the required file’s contents. Marker files such as `draft.webt` may be empty. |
| Incomplete plugin header | [`README.md` header](/reference/write-a-plugin/#generate-a-page-with-a-plugin) · Four bold labels with no blank lines between them |
| Disallowed file | Remove symbolic links, local data, dependencies and unsupported file types. |
