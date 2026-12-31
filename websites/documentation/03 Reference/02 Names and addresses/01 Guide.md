# Names, slugs and addresses

The folder `Articles/01 My article` creates a page at `/articles/my-article/`. Changing the number reorders the list. Changing the words can affect the address. To change only the displayed title, use [name.webt](/features/names-and-descriptions/#change-the-title).

## Which field to use

| Task | Field and example |
| --- | --- |
| Find the folder on disk | `path` → `Articles/01 My article` |
| Keep the sorting prefix | `rawName` → `01 My article` |
| Read the name without its number | `name` → `My article` |
| Read a custom title | `displayName` if `name.webt` exists |
| Identify an entry in its collection | `slug` → `my-article` |
| Write an HTML link | `route` → `/articles/my-article/` |

In a template, the [displayName helper](/reference/template-helpers/#names-and-values) chooses the custom title or ordinary name. Use `route` for links even when you know the slug.

## Reading order

With name sorting, `2. My page` comes before `10. My article`. To produce the title, webette removes an initial number and the spaces, dots, dashes and underscores that immediately follow it. A folder named just `2026` keeps its number as a title. Blocks also lose the extension. `03 My photo.jpg` gives **My photo**.

[Sorting by date](/reference/site-configuration/#sorting) can change the order while keeping the names.

## How slugs work

webette removes combining accents, converts `ß`, `æ` and `œ` to `ss`, `ae` and `oe`, then lowercases the name. Runs of characters outside `a–z` and `0–9` turn into a dash. Dashes at the edges disappear. If nothing remains, the slug is `untitled`.

`01 My café page` becomes `my-cafe-page`. For a title in another script, you can keep a short Latin name on disk and put the full title in `name.webt`.

## Conflicts and nested folders

Sibling folders `Café` and `Cafe` both request `cafe`. webette appends a number. If `Cafe-2` exists too, the second café receives `cafe-3`. A collection takes priority over an entry beside it. Two explicit routes targeting the same address stop the build.

Collections `Projects/Photos` and `Archive/Photos` can both end in `/photos/`. Their `slug` values remain unique across the site. `routeSlug` holds the local segment when different. To [link to a page in Markdown](/features/augmented-markdown/#link-two-pages), supply the collection path, for example `[My photo](collection: Archive/Photos, entry: My photo)`.

## Special folders

`index` provides an [introduction](/features/navigation-and-indexes/#introduce-a-section). Names starting with `.` or `_` stay out of the regular page list. Cartridges use `_templates` for the theme, `_plugins` for plugins and `_assets` for [collection media](/features/collection-assets/#prepare-the-folder). `_public` holds build output.

## Portable names

For a folder created by the console or a [cartridge file](/reference/cartridge-format/#rejected-zip), avoid leading and trailing spaces, leading and trailing dots, control characters and `< > : " / \ | ? *`. The Windows names `CON`, `PRN`, `AUX`, `NUL`, `COM1` to `COM9` and `LPT1` to `LPT9` are reserved even with an extension.
