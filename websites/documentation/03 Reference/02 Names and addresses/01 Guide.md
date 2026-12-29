# Names and addresses

Your site keeps several versions of a name. Each has a different job. Take the folder `02 Un été à Dieppe` in the collection `01 Carnets`.

- `rawName` is the name on disk, `02 Un été à Dieppe`.
- `name` is the title without the sorting prefix, `Un été à Dieppe`.
- `slug` is the part for the address, `un-ete-a-dieppe`.
- `route` is the path from the site root, `/carnets/un-ete-a-dieppe/`.
- `displayName` is an optional label from `name.webt`. It leaves the address alone.

## Order

An initial number sorts names numerically. Spaces, dots, underscores and dashes directly after the number leave the title too. `2. North` sorts before `10. South`. If a folder is called `2026`, the number stays as its title. To keep a date at the front of a longer title, set its display name separately.

For blocks, the file extension tells webette how to read the file. The title leaves it out. `03 The pier.jpg` gives a block named **The pier**.

## Addresses

webette removes combining accents, lowercases the name and replaces runs of characters outside `a–z` and `0–9` with a dash. It drops dashes at the edges. If nothing remains it uses `untitled`. You can give a folder a short Latin name on disk and keep the original spelling or script in `name.webt`.

Names such as `Café` and `Cafe` can lead to the same address. webette adds a number within the same folder. If `Cafe-2` is also present, the second café gets `cafe-3`. A section keeps its address when a page beside it has the same name. Two explicit routes pointing to the same page stop the build.

`Work/Photos` and `Personal/Photos` both end in `/photos/`. Use the full path to refer to the right album, for example `[A day off](collection: Personal/Photos, entry: Sunday)`. In templates, use `route` for links. The collection `slug` is unique across the site. Check the [model](/reference/model-and-history/) after a move or rename.

## Special folders

Use `index` for a page introduction. Keep `_templates` for the theme, `_assets` for [collection media](/features/collection-assets/) and `_public` for generated files. Hidden folders and names beginning with an underscore stay out of the ordinary page list.

See [Names and descriptions](/features/names-and-descriptions/) for a different title or a short introduction.
