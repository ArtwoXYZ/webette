# Tags and dates

Tags are keywords attached to an entry. Dates are set during a build. The [theme](/developers/tags-in-templates/) controls where they appear.

## Tag an entry

Create `tag.webt` in the entry folder. Write one tag per line without a `#`.

```text
seedlings
kitchen
```

Use the singular filename. webette ignores blank lines and duplicates. A `#` in the file becomes part of the keyword.

## Find entries by tag

Depending on the [tag settings](/reference/site-configuration/#tags), webette can generate a page per tag across the site, within each collection, or both. Unlisted entries stay out of these lists.

## Set a date

| Date | Default | With the [Entry dates plugin](https://hub.webette.org/plugins/entry-dates/) |
| --- | --- | --- |
| Created | First build that includes the entry | `created.webt` |
| Updated | Last detected content change | `updated.webt` |

**Test** and **Publish** leave the creation date alone. Changing tags alone keeps both dates. To preserve dates when moving to another computer, include [the history](/reference/model-and-history/) in your copy.

With the plugin installed, write the date in the corresponding file alongside the blocks. `2025-03-08` means midnight UTC. For local time with an offset use a timestamp such as `2025-03-08T14:00:00+01:00`.
