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

**Share site data for search and filters** · `site.publicModel`

This option creates [`webette.json`](/reference/model-and-history/#the-public-model). The theme provides the search field and filters. The Guide and Portfolio cartridges already use this file.

**Anyone can read the published file.** It includes titles, summaries, addresses, tags, dates, media names and passages selected by the theme. Drafts and unlisted content are excluded.

- To check its contents, choose **Build → Open folder** and open `webette.json`.
- To remove it, turn the option off, save, build and publish again. For manual uploads, delete the old file on the server too.

## Preview

| Option | Key | Values |
| --- | --- | --- |
| Port | `serve.port` | `0` for a free port, or 1 to 65,535 |
| Show drafts in previews | `serve.includeDrafts` | Affects **Test** only. **Build** excludes drafts |

## Page layout

| Group | Options in `webette.settings.json` |
| --- | --- |
| Templates | `templates.layout`, `templates.index` · [Layout precedence](/reference/template-context/#layout-selection) |
| Build | `build.generateIndex`, `build.prettyPrint`, `build.protectAssets`, [`build.writeHtaccess`, `build.writeNginxSample`](/features/sitemap-and-server-settings/#server-files) |
| Markdown | `markdown.treatTxtAsMarkdown`, `markdown.headingShift` (−5 to 5) |
| Images | `images.format`, `images.quality` (1 to 100), [`images.reencodeDefault`](/reference/media-settings/#images) |

**Hide asset directory listings** adds an `index.html` to media folders. Individual files remain accessible by their direct URLs.

## Where are my choices saved?

`webette.settings.json` stores only changes made in the console. It lives in the site folder alongside [`webette.config.ts`](/reference/site-configuration/).

Highest priority first — [command line](/reference/command-line/) → `webette.settings.json` → `webette.config.ts` → defaults.

Keep `webette.settings.json` when moving computers. For a [cartridge](/reference/cartridge-format/), move shared settings into the configuration and leave this file out of the copy.

## Undo a change

| Command | Effect |
| --- | --- |
| **Undo last change** | Swaps the entire file with its single backup `.webette/settings.previous.json` |
| **Use defaults** | Clears choices for the open group only |

Both commands leave `webette.config.ts` intact.
