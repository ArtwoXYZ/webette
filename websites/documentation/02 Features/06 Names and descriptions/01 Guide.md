# Titles and descriptions

The folder is called `01 My entry`. You’ve already shared a link to this [entry](/reference/glossary/#entry). Now you want the title at the top of the page to read “My first seedlings”.

## Change the title

Keep the folder name. Create a file called `name.webt` inside it and write only the title you want to display.

```text
My first seedlings
```

<figure class="example">
  <div class="files"><b>01 My entry</b><span>01 Text.md</span><span class="new">name.webt</span></div>
  <div class="paper"><b>My first seedlings</b><span>I’ve set aside a corner of the kitchen for my seedlings.</span></div>
  <figcaption>A theme that uses the display title shows “My first seedlings”. The address still ends in /my-entry/.</figcaption>
</figure>

In **My site**, check two places. The page heading now reads “My first seedlings”. The link on the **My collection** index uses that title too. Both pick up the value from `name.webt`.

Links you wrote in a text block keep the wording you chose.

The same principle applies to a collection. Put `name.webt` in the collection folder to give it a title.

## Add a description

A description summarizes the entry. Add `description.webt` to the entry folder and write a sentence.

```text
Three pots on the windowsill, from sowing the seeds to the first leaves.
```

The [theme](/reference/glossary/#theme) decides where that sentence appears. It might place it below a title in a list, use it to describe the page to search engines or leave the field unused.

For a sentence that belongs in the body of the entry, write it in a text block.

## Check the title and summary

> [!CHECK]
> Does the summary appear as a paragraph at the end of the page? The file may be called `description.webt.txt`. The `.txt` extension makes it a text block. Its full name should be `description.webt`.

If a title or summary is missing, make sure the file is in the right entry folder. Check the collection index too. Some themes display the summary there and leave it off the entry page.

If you develop the theme, see [how to use the title and description in the layout](/features/templates-and-layouts/#title-and-description).
