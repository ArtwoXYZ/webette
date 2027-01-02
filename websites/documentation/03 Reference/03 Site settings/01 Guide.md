# Site settings

**Settings → Site settings** · Press **Save** and restart **Test** to update the preview.

## Title and address

| Site details | `webette.settings.json` | Use |
| --- | --- | --- |
| Title | `site.title` | Site name. For one entry use [`name.webt`](/features/names-and-descriptions/) |
| Author | `site.author` | Author name available in the theme |
| Language | `site.lang` | Content language, such as `en` or `en-GB` |
| Website URL | `site.url` | [Full public URL](/features/sitemap-and-server-settings/#public-address) · Optional for previews |

## Search and filters

**Site details → Share site data for search and filters** · `site.publicModel`

This option creates [`webette.json`](/reference/model-and-history/#the-public-model). Themes can use this file to [provide search](/cookbook/search-articles/) or filters, as the Documentation and Portfolio cartridges do.

**Anyone can read the published file.** It includes titles, summaries, addresses, tags, dates, media names and passages selected by the theme. Drafts and unlisted content are excluded.

- To check its contents, choose **Build → Open folder** and open `webette.json`.
- To remove it, turn the option off, save, build and publish again. For manual uploads, delete the old file on the server too.

## Preview

| Option | Key | Values |
| --- | --- | --- |
| Port (0 = automatic) | `serve.port` | Leave `0` for a free port or enter a number from 1 to 65,535 |
| Show drafts in previews | `serve.includeDrafts` | Affects **Test** only. **Build** excludes drafts |

## Page layout

| Templates | Key | Default layout |
| --- | --- | --- |
| Entries | `templates.layout` | Entry page |
| Collections | `templates.index` | Home page and collection indexes |

[Custom layouts](/reference/template-context/#layout-selection) still take precedence.

## Build

| Option | Key | Effect |
| --- | --- | --- |
| Generate index pages | `build.generateIndex` | Creates the home page and collection indexes |
| Format HTML | `build.prettyPrint` | Indents the HTML in generated pages |
| Hide asset directory listings | `build.protectAssets` | Adds an `index.html` to media folders. Individual files remain accessible by URL |
| Create .htaccess | `build.writeHtaccess` | Adds `_public/.htaccess` for Apache |
| Create an Nginx example | `build.writeNginxSample` | Writes `.webette/build/nginx.conf` on your computer |

If you clear **Generate index pages**, webette skips the home page and collection indexes even when their `index/` folders contain blocks. [Publish requires `index.html` at the root of `_public`](/features/troubleshooting/#cannot-publish-without-a-home-page).

[Apache and Nginx files](/features/sitemap-and-server-settings/#server-files)

## Markdown

| Option | Key | Effect |
| --- | --- | --- |
| Read .txt as Markdown | `markdown.treatTxtAsMarkdown` | Applies [Markdown formatting](/features/augmented-markdown/#write-text) to `.txt` files |
| Shift headings (−5 to 5) | `markdown.headingShift` | With `1`, `#` becomes `<h2>` and `##` becomes `<h3>` |

## Images

| Option | Key | Effect |
| --- | --- | --- |
| Image format | `images.format` | Output format for converted images · `webp`, `png`, `jpeg` or `avif` |
| Quality (1–100) | `images.quality` | Higher values can preserve more detail and increase file size |
| Convert images by default | `images.reencodeDefault` | Also converts the [full-size version](/reference/media-settings/#images) |

## Where are my choices saved?

`webette.settings.json` stores only changes made in the console. It lives in the site folder alongside [`webette.config.ts`](/reference/site-configuration/).

Highest priority first — [command line](/reference/command-line/) → `webette.settings.json` → `webette.config.ts` → defaults.

Keep `webette.settings.json` when moving computers. For a cartridge, [transfer the settings you want to share](/reference/cartridge-format/#transfer-console-settings) before creating the ZIP.

## Undo a change

| Command | Effect |
| --- | --- |
| **Undo last change** | Swaps the entire file with its single backup `.webette/settings.previous.json` |
| **Use defaults** | Clears choices for the open group only |

Both commands leave `webette.config.ts` intact.
