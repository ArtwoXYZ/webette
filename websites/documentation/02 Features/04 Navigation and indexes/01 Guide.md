# Home and collection indexes

The site [index](/reference/glossary/#index) is the home page. A collection index lists its entries. By default, webette creates both pages even without an `index/` folder. [Generate index pages](/reference/site-settings/#build) controls both.

## Introduce a collection

| Block location | Page |
| --- | --- |
| `index/` in the site folder | Home page |
| `index/` in a collection | That collection’s index |
| `index/` in a nested collection | That nested collection’s index |

To introduce a list, put the text in `index/01 Introduction.md` **inside the collection**. The [index layout](/reference/template-context/#indexes-and-tags) determines where the blocks appear in relation to the entries.

```md
All times are local.
```

A text file placed directly among the entry folders turns the collection into [a single entry](/features/site-folders/#one-page-instead-of-several).

## Entry order and visibility

- [Folder numbers](/reference/names-and-addresses/#reading-order) determine order when sorting by name.
- `name.webt` changes the [displayed title](/features/names-and-descriptions/) while keeping the address.
- [`unlisted.webt`](/features/draft-ignore-and-unlisted/#share-a-page-by-address) removes an entry from the automatic list. Its page remains accessible.

## Change the menu or layout

A [menu](/cookbook/make-a-reading-list/) can appear on several pages. A [home page layout](/cookbook/change-the-home-page/) changes how the site index looks independently of other indexes.
