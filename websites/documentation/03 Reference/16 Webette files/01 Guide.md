# .webt files

| File | Location | Contents |
| --- | --- | --- |
| [`name.webt`](#name-webt) | Entry or collection | Title |
| [`description.webt`](#description-webt) | Entry or collection | Summary |
| [`tag.webt`](#tag-webt) | Entry | One tag per line |
| [`draft.webt`](#draft-webt) | Entry or index | Empty |
| [`unlisted.webt`](#unlisted-webt) | Entry or collection | Empty |
| [`ignore.webt`](#ignore-webt) | Entry or index | One block name per line |
| [`navigation.webt`](/reference/navigation-plans/) | Entry or index | Navigation plan |
| [`reference.webt`](/features/reuse-a-block/) | Entry or index | Block to reuse |

## name.webt

Plain-text title. Sets `displayName` and preserves the page address. [Name and display title](/features/names-and-descriptions/)

## description.webt

Plain-text summary. A theme can use `description` in a list, on the page or in metadata.

## tag.webt

Use the singular file name. webette ignores `tags.webt`, trims line ends and removes empty lines and duplicates. A leading `#` becomes part of the tag. [Tags and dates](/features/tags-and-dates/)

## draft.webt

The presence of the file marks a draft. Place it in each affected entry. A file in the collection folder has no effect on its entries. [Preview drafts](/reference/site-settings/#preview)

## unlisted.webt

Removes content from automatic lists, tag pages, the sitemap and the public model. Entry pages remain accessible by address. Markdown links stay in place.

On a collection, this applies to nested collections and their entries. Its index uses the [`accessForbidden` layout](/reference/template-context/#error-pages).

## ignore.webt

Use the complete file or folder name including its number and extension. Empty lines and lines starting with `#` are ignored. `*` is a literal character.

```text
02 Photo.jpg
03 Another photo.jpg
```

A block excluded from display can still be copied or referenced. [File visibility](/features/draft-ignore-and-unlisted/)

## navigation.webt and reference.webt

These two files form blocks. They can be numbered, for example `01 navigation.webt` and `03 reference.webt`.

## Files read by plugins

`created.webt` and `updated.webt` set dates when the [Entry dates plugin](/features/tags-and-dates/#set-a-date) is enabled. Other plugins document their own files in their `README.md`.
