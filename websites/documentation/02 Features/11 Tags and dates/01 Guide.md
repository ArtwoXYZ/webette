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

You start an entry on Monday and read the draft with **Test**. On Wednesday, you remove `draft.webt` and press **Build**. webette records Wednesday as the creation date because this is the first build to include the entry.

If you edit the text, webette updates the modification date on the next build. If you only add a tag, both dates stay the same.

The creation date can therefore be earlier than publication. If you move to another computer, [copy the site’s history too](/reference/model-and-history/#move-to-another-computer) to keep these dates.

Importing an archive? Use the [entry dates plugin](/features/plugins/#install-a-plugin) to keep each publication date in the entry folder.

With that plugin installed, create `created.webt` in the entry folder. For March 8, 2025, write `2025-03-08`. If you also know the revision date, put it in `updated.webt`.

A date without a time means midnight UTC. If the page shows the day before, [include a time and offset](/developers/tags-in-templates/#set-a-date).

The [.webt file reference](/reference/webette-files/#files-read-by-plugins) distinguishes these files from the ones webette reads directly.
