# Draft, ignore and unlisted

Which file you need depends on what you want the reader to see. Put the marker inside the folder it affects.

| File | In Test | In Build |
| --- | --- | --- |
| `draft.webt` | Preview the entry by default | The entry is left out |
| `ignore.webt` | Skip the named blocks in the usual layout | Skip the same blocks |
| `unlisted.webt` | Leave the item out of automatic lists | Leave it out of lists and the sitemap |

## Keep a page in progress

Create an empty file called `draft.webt` inside the entry. Remove it when you want the page in the next build. The command `serve --no-include-drafts` hides drafts in the preview too. A build excludes them even if the preview showed them.

Avoid linking from a published page to a draft. That link has no destination in the build. Check the log before publishing.

## Leave a block out of the layout

In `ignore.webt`, write the exact filenames, one per line.

```text
# Keep these out of the article
02 Sketch.jpg
03 Earlier ending.md
```

Include number prefixes, spaces and extensions. An asterisk has no special meaning. A named block may still be resolved, referenced or copied as an asset. Keep private files outside your site folder.

## Share a page by its address

Put an empty `unlisted.webt` in the entry. The page is still generated and anyone with the address can open it. A collection with this marker gets a folder listing unavailable page at its index. Its entries also stay out of automatic lists.

Unlisted pages have no password. A hand-written link can still point to one.
