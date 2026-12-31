# .webt files

The name of a `.webt` file tells webette how to read it. Put it in the folder it applies to. An **empty** file is enough to mark a draft. To give an entry a **title**, write the title in the file.

<figure class="example">
  <div class="files"><b>01 My entry</b><span>01 Text.md</span><span class="new">name.webt</span></div>
  <div class="paper"><b>My first seedlings</b><span>I’ve set aside a corner of the kitchen for my seedlings.</span></div>
  <figcaption>The title comes from name.webt. The paragraph is a text block.</figcaption>
</figure>

## name.webt

In an entry or collection, this sets a display title. Write just the title, for example `My first seedlings`. It becomes the value of `displayName`. The folder name and address stay the same.

[How the name and title differ](/features/names-and-descriptions/#change-the-title).

## description.webt

In an entry or collection, this holds a plain text summary. The theme can use the `description` field in a listing, on the page itself or in its metadata.

## tag.webt

In an entry, put one tag per line. webette trims spaces at both ends of each line, skips empty lines and keeps each value once.

Write `seedlings` for the tag “seedlings”. Here a `#` would become part of the tag. [Use tags](/features/tags-and-dates/#tag-an-entry).

## draft.webt

In an entry, this empty file marks a draft. A build for visitors leaves the entry out. A preview can [include drafts](/reference/site-settings/#preview).

## unlisted.webt

This empty file affects listings. What it does depends on where you put it.

- **In an entry**, the page remains available at its address. It disappears from the automatic index, tag listings and sitemap.
- **In a collection**, the collection disappears from automatic lists. Its address shows the `accessForbidden` layout in place of the index. Readers can still open published entries at their own addresses.

Handwritten links stay in place. [See the example for an entry](/features/draft-ignore-and-unlisted/#share-a-page-by-address).

## ignore.webt

In an entry, list the blocks to leave out of the `blocks` list used by the template. Each line must match a file or folder name exactly, including its number and extension.

```text
02 Photo.jpg
03 Another photo.jpg
```

To remember why you left out these photos, you can insert a comment such as `# Waiting for captions` on a line of its own. In `ignore.webt`, webette skips blank lines and lines that start with `#`. It treats `*` as an ordinary character.

The engine can still copy a media file or find it through [a reference](/features/reuse-a-block/). [Leaving a block off the page](/features/draft-ignore-and-unlisted/#leave-out-a-block) does not protect the file.

## navigation.webt and reference.webt

These two files have a position among the blocks. You can number them.

- `01 navigation.webt` supplies a [navigation plan](/reference/navigation-plans/) that the theme can display.
- `03 reference.webt` [reuses a block](/features/reuse-a-block/#as-a-separate-block) in third place if the other two have the numbers `01` and `02`.

## Files read by plugins

A plugin can define its own files. For example, the [entry dates plugin](/features/tags-and-dates/#set-a-date) reads `created.webt` and `updated.webt`. Check that the site loads the plugin before adding them.
