# Add tags and a date

An entry in your photo collection can be about both gardening and cooking. [Tags](/reference/glossary/#tag) let readers find other entries on those subjects, even in a different collection.

## Tag an entry

Create `tag.webt` inside the entry folder. Put one word or phrase on each line.

```text
seedlings
kitchen
```

The entry folder stays where it is. You can give the same tags to other entries, such as a text about sprouting seeds.

## Find entries by tag

If **seedlings** is a link, follow it to see other entries with the same tag. The list may cover just the current collection or all collections.

Some themes display plain text tags. Others use them to filter entries.

If you’re building the site, see [how to display tags and generate the lists](/developers/tags-in-templates/#generate-tag-pages).

## Set a date

By default, webette dates an entry the first time it appears in a local build. **Test** counts too, even for a draft. Editing the text changes the modification date. Changing only the tags leaves the date unchanged.

The creation date can therefore be earlier than publication. It can also reset [if you lose the local history](/reference/model-and-history/#move-to-another-computer).

Importing an archive? Use the [entry dates plugin](/features/plugins/#install-a-plugin) to keep each publication date in the entry folder.

With that plugin installed, create `created.webt` in the entry folder. For March 8, 2025, write `2025-03-08`. If you also know the revision date, put it in `updated.webt`.

A date without a time means midnight UTC. If the page shows the day before, [include a time and offset](/developers/tags-in-templates/#set-a-date).

The [.webt file reference](/reference/webette-files/#files-read-by-plugins) distinguishes these files from the ones webette reads directly.
