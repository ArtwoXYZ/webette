# Names, slugs and addresses

`Info/01 Hours/` → `/info/hours/` → `_public/info/hours/index.html`

## Which field to use

| Field on `entry` | Value | Use |
| --- | --- | --- |
| `path` | `Info/01 Hours` | Path from the site folder |
| `rawName` | `01 Hours` | Full folder name |
| `name` | `Hours` | Name without number |
| `displayName` | `Opening hours` | Optional title from [`name.webt`](/features/names-and-descriptions/) |
| `slug` | `hours` | Unique key in the collection |
| `route` | `/info/hours/` | Address to use in HTML links |

### Which name goes in a link?

| Where | Link |
| --- | --- |
| [Markdown](/features/augmented-markdown/#link-two-pages) | `[Opening hours](collection: Info, entry: Hours)` |
| [Handlebars](/reference/handlebars/) · `{{#each entries}}` | `<a href="{{route}}">{{displayName this}}</a>` |

Markdown destinations resolve by full name, then name without the number, then slug or ID. The label in brackets stays as written. `displayName` follows title changes.

## Reading order

- Name sorting compares whole numbers. `2. Photos` precedes `10. Videos`. [Date sorting](/reference/site-configuration/#sorting) can change this order.
- For `name`, webette strips the leading number and following spaces, periods, hyphens or underscores. An all-numeric name such as `2026` stays intact.
- Block names also drop the extension. `02 Portrait.webp` → `Portrait`.

## How slugs work

1. Remove decomposable accents and convert `ß`, `æ` and `œ` to `ss`, `ae` and `oe`.
2. Convert to lowercase. Replace each run of characters outside `a–z` and `0–9` with one hyphen.
3. Trim hyphens from both ends. An empty result becomes `untitled`.

`01 Cœur d’été` → `coeur-d-ete`

## Conflicts and subfolders

webette reserves requested slugs first, then numbers duplicates in reading order. Moving or renaming one folder can change another folder’s address.

| Folder | Without third folder | With all three folders |
| --- | --- | --- |
| `01 Café` | `cafe` | `cafe` |
| `02 Cafe` | `cafe-2` | `cafe-3` |
| `03 Cafe-2` | — | `cafe-2` |

### Sibling collections

A collection takes precedence over a sibling entry. Two collections with the same [configured route](/reference/site-configuration/#site-and-collections) stop the build.

Collection slugs are unique across the site. `routeSlug` stores the local URL segment when it differs from the slug.

| Folder | `slug` | `routeSlug` | `route` |
| --- | --- | --- | --- |
| `Archive/Photos` | `photos` | absent | `/archive/photos/` |
| `Projects/Photos` | `photos-2` | `photos` | `/projects/photos/` |

## Reserved folders

- `index/` — [Home or collection index blocks](/features/navigation-and-indexes/).
- `_assets/` — [Collection media](/features/collection-assets/).
- `.` or `_` at the start of a name — folder excluded from entries and collections by default.

Template, plugin and output folders depend on the [configuration](/reference/site-configuration/).

## Portable names

For folders created in the app and [cartridge files](/reference/cartridge-format/#rejected-zip), avoid leading and trailing spaces or periods, control characters and `< > : " / \ | ? *`.

Reserved Windows names, even with an extension — `CON`, `PRN`, `AUX`, `NUL`, `COM1`–`COM9`, `LPT1`–`LPT9`.
