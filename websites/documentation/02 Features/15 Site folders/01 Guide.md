# Folders, entries and blocks

webette identifies [entries](/reference/glossary/#entry) and [collections](/reference/glossary/#collection) by what their folders contain. You choose the names.

## Where do files go?

| Content | Example path from the site folder |
| --- | --- |
| A text [block](/reference/glossary/#block) on the home page | `index/01 Text.md` |
| Entry outside a collection | `Contact/01 Text.md` |
| Entry in a collection | `Info/01 Hours/01 Text.md` |
| Image block in the same entry | `Info/01 Hours/02 Map.png` |
| Collection introduction | `Info/index/01 Text.md` |
| Entry in a nested collection | `Info/Transport/Bus/01 Text.md` |

A collection groups one or more entry folders. Each content file is a block in its entry or index.

`index` is the [default reserved name](/reference/names-and-addresses/#reserved-folders). Without this folder, a theme can still list the entries.

## One page instead of several

When webette finds a content file directly inside a folder, it treats the folder as an entry. Its subfolders become blocks of that entry. To introduce a collection, move the file into [its index](/features/navigation-and-indexes/#introduce-a-collection).

An empty folder or one containing only metadata such as `name.webt` does not create an entry.

## Folder and file order

With [name sorting](/reference/names-and-addresses/#reading-order), put a number before each name to order blocks, entries and collections. Within a folder, `2` comes before `10`. A different [sort order](/reference/site-configuration/#sorting) can give dates priority.

## Reserved files and folders

| Name | Purpose |
| --- | --- |
| [`webette.config.ts`](/reference/site-configuration/) | Site configuration |
| [`webette.settings.json`](/reference/site-settings/) | Choices saved by the console |
| [`.webt`](/reference/webette-files/) | Titles, descriptions, tags, visibility and navigation |
| [`_assets`](/features/collection-assets/) | Collection files available to the theme |
| [`_public`](/cookbook/publishing/) | Latest build by default |
| [`.webette`](/reference/model-and-history/) | Local model, history and working files |
