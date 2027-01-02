# Titles and descriptions

The title comes from the [folder name](/reference/names-and-addresses/) without its number. To change the title and keep the same address, add `name.webt` in that folder.

## Change the title

| Title | Where to change it |
| --- | --- |
| Entire site | [Site settings → Site information](/reference/site-settings/#title-and-address) |
| Collection | `name.webt` in the collection folder |
| Entry | `name.webt` in the entry folder |
| Heading inside the text | The line starting with `##` in the [Markdown block](/features/augmented-markdown/#write-text) |

Write just the title in `name.webt`. For an entry called `01 Hours` outside any collection, this title keeps the address `/hours/`.

```text
Opening hours
```

Handwritten links keep their labels. In a template, [`displayName`](/reference/template-helpers/#names-and-values) uses the new title.

## Add a description

In the entry or collection folder, write a plain text summary in `description.webt`.

```text
Park opening hours on weekdays, weekends and public holidays.
```

The theme can use this summary in a list, on the page or in the HTML description. For a paragraph in the body of the page, use a text block.

## Check the title and summary

- If the summary appears at the bottom of the page as a block, check the extension. `description.webt.txt` is a text file.
- If the name is right but the text is missing, check the file location and [the fields the theme uses](/features/templates-and-layouts/#title-and-description).
