# Add an entry to a collection

**My page** and **My collection** sit side by side on the home page. This time the new [entry](/reference/glossary/#entry) belongs alongside **My entry** in the collection listing.

## Create a second entry

Inside `My collection`, create a folder called `02 My other entry`. It belongs next to `01 My entry`.

<figure class="example">
  <div class="files"><b>My collection</b><span class="folder">01 My entry</span><span class="folder new">02 My other entry</span></div>
  <div class="files"><b>02 My other entry</b><span class="new">01 Text.md</span></div>
  <figcaption>The folder number puts the entry second in the list. Inside it, the first block starts at 01.</figcaption>
</figure>

Add the file `01 Text.md` to **the new entry** and write this text.

```md
I’ve started growing vegetables on the balcony.

## The first leaves

Three seeds have sprouted in an **egg carton**.
```

In the preview, follow **My collection**, then **My other entry**.

The title **My other entry** comes from the folder. Both paragraphs and the heading **The first leaves** make up a single block. They all come from the same file. In [Markdown](/features/augmented-markdown/#write-text), `##` starts a heading and `**` on each side of a word makes it bold.

## Add a summary

Go back to **My collection**. The list shows two titles. You’ll add a summary below the second one so readers know what the entry is about before they open it.

In `02 My other entry`, next to `01 Text.md`, create a file called `description.webt`. Write this sentence in it.

```text
News from my seedlings.
```

![The index for My collection shows two links. The summary “News from my seedlings.” appears under the second link.](block: 02 Articles.png)

The description tells readers about the entry. This site’s [theme](/reference/glossary/#theme) shows it in the list. If you open the entry, the text is unchanged.

> [!CHECK]
> If the summary appears at the end of the entry, check the file name. webette reads `description.webt.txt` as a text block. Remove the final `.txt` to get `description.webt`.

## Change the order

Change `02` to `00` in the folder name `02 My other entry`. Look at the listing in the preview.

<figure class="example sequence">
  <div class="files"><b>My collection</b><span class="folder new">00 My other entry</span><span class="folder">01 My entry</span></div>
  <div class="paper"><b>My collection</b><span class="sample-link">My other entry</span><small>News from my seedlings.</small><span class="sample-link">My entry</span></div>
  <figcaption>The link and its summary move to the top of the list together. The address of the entry stays the same.</figcaption>
</figure>

Name the folder `02 My other entry` again to restore the original order.
