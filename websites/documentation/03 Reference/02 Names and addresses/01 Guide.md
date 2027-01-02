# Names, slugs and addresses

The [entry](/reference/glossary/#entry) in `My collection/01 My entry` has the address `/my-collection/my-entry/`.

Changing the number reorders the entry. Changing the words can affect its address. To change only the displayed title, use [name.webt](/features/names-and-descriptions/#change-the-title).

## Which field to use

| Task | Field and example |
| --- | --- |
| Find the folder on disk | `path` → `My collection/01 My entry` |
| Keep the sorting prefix | `rawName` → `01 My entry` |
| Read the name without its number | `name` → `My entry` |
| Read a custom title | `displayName` if `name.webt` exists |
| Identify an entry in its collection | `slug` → `my-entry` |
| Write an HTML link | `route` → `/my-collection/my-entry/` |

In a template, the [displayName helper](/reference/template-helpers/#names-and-values) chooses the custom title or ordinary name. Use `route` for links even when you know the [slug](/reference/glossary/#slug).

### Which name goes in a link?

Suppose `name.webt` reads “My first seedlings”. The folder is still called `01 My entry`.

| Where you write the link | Example |
| --- | --- |
| In a Markdown block | `[My first seedlings](collection: My collection, entry: My entry)` |
| In the index template, inside `{{#each entries}}` | `<a href="{{route}}">{{displayName this}}</a>` |
| Link shown in both cases | **My first seedlings** → `/my-collection/my-entry/` |

In a Markdown destination, webette looks for the full folder name, then the name without its number, then the slug or ID. You choose the words in square brackets. If you change the title later, the template helper picks up the new one. The Markdown link keeps the text you wrote.

## Reading order

With name sorting, `2. My page` comes before `10. My entry`.

To produce the title, webette removes an initial number and the spaces, dots, dashes and underscores that immediately follow it. A folder named just `2026` keeps its number as a title.

Blocks also lose the extension. `03 My photo.jpg` gives **My photo**.

[Sorting by date](/reference/site-configuration/#sorting) can change the order while keeping the names.

## How slugs work

webette removes combining accents, converts `ß`, `æ` and `œ` to `ss`, `ae` and `oe`, then lowercases the name. Runs of characters outside `a–z` and `0–9` turn into a dash. Dashes at the edges disappear.

If nothing remains, the slug is `untitled`.

`01 My café page` becomes `my-cafe-page`. For a title in another script, you can keep a short Latin name on disk and put the full title in `name.webt`.

## Conflicts and nested folders

webette works from the folders present at each build. A link you’ve already shared can end up pointing to another entry.

Take two entries in **My collection**. Both names yield `cafe` once the accent is stripped. Now add a third entry whose name already includes `-2`.

| Folder | At first | After adding `03 Cafe-2` |
| --- | --- | --- |
| `01 Café` | `cafe` | `cafe` |
| `02 Cafe` | `cafe-2` | `cafe-3` |
| `03 Cafe-2` | absent | `cafe-2` |

The link `/my-collection/cafe-2/` now opens **the third entry**. webette reserves the requested names first and assigns suffixes in the order it encounters the folders. Swapping the first two folder numbers could also change which entry gets `cafe`.

Before sharing a link, choose folder names with distinct slugs, such as `Harbour Café` and `Park Café`. Both can still display **Café** with [`name.webt`](/features/names-and-descriptions/#change-the-title).

### Sibling collections

A collection takes priority over an entry beside it. If you assign the same [route](/reference/glossary/#route) to two collections, the build stops. Give them [distinct addresses in the configuration](/reference/site-configuration/#site-and-collections) or remove one of the rules.

Take two collections called **Photos** in different folders. On a site with just these two branches, here’s what you’ll find in `.webette/build/model/site.json`.

| Folder | `slug` | `routeSlug` | `route` |
| --- | --- | --- | --- |
| `Archive/Photos` | `photos` | absent | `/archive/photos/` |
| `Projects/Photos` | `photos-2` | `photos` | `/projects/photos/` |

Here webette encounters **Archive** first. The `-2` suffix distinguishes the collections in the model. Both addresses can end in `photos` because they have different parents.

`routeSlug` holds the local segment when different. To [link to a page in Markdown](/features/augmented-markdown/#link-two-pages), supply the collection path, for example `[My photo](collection: Archive/Photos, entry: My photo)`.

## Special folders

`index` provides an [introduction](/features/navigation-and-indexes/#introduce-a-collection). Names starting with `.` or `_` stay out of the regular page list.

Cartridges use `_templates` for the theme, `_plugins` for plugins and `_assets` for [collection media](/features/collection-assets/#prepare-the-folder). `_public` holds build output.

## Portable names

For a folder created by the app or a [cartridge file](/reference/cartridge-format/#rejected-zip), avoid leading and trailing spaces, leading and trailing dots, control characters and `< > : " / \ | ? *`.

The Windows names `CON`, `PRN`, `AUX`, `NUL`, `COM1` to `COM9` and `LPT1` to `LPT9` are reserved even with an extension.
