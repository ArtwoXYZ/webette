# Add an entry to a collection

So far, the [index](/reference/glossary/#index) for **My collection** has just one link, **My entry**. Add **My other entry** and you’ll have two links on the index, one for each [entry](/reference/glossary/#entry).

Reopen [My site](/concept/start/#come-back-tomorrow). Start **Test** if needed, then choose **Website → My collection**. Leave this index open in your browser.

## Create a second entry

1. Press **Folder** in the console. Inside `My collection`, create `02 My other entry` next to `01 My entry`.
2. Give this entry its first block. Save the text below in `My collection/02 My other entry/01 Text.md`.

```md
I’ve started growing vegetables on the balcony.

## The first leaves

Three seeds have sprouted in an **egg carton**.
```

Open **My other entry** from the index.

The title comes from the entry name. Everything below it, including the subheading, comes from one block. In [Markdown](/features/augmented-markdown/#write-text), two `#` characters create a subheading and double asterisks make words bold.

## Add a summary

A summary describes the entry. The sample theme shows it below the entry title on the collection index. Create `description.webt` next to `01 Text.md` and write this sentence in plain text.

```text
News from my seedlings.
```

Return to **My collection**. The summary appears under **My other entry**. Open the entry and check that its text hasn’t changed.

> [!TIP]
> Does the summary appear at the end of the text instead? [Check the full file name](/concept/everything-is-a-folder/#check-the-file-name). webette reads `description.webt.txt` as a text block. Rename it to `description.webt`.

![The index for My collection shows two links. The summary “News from my seedlings.” appears under the second link.](block: 02 Articles.png)

## Change the order

The entry’s address ends in `/my-collection/my-other-entry/`. Change `02` in the folder name to `00`.

Return to the index. The entry now comes first and its address is still the same. Put `02` back for the next lesson.

In this collection, the folder number sets the order of the entries. To change the title and keep the address, [write the new title in `name.webt`](/features/names-and-descriptions/#change-the-title).

You can now [keep this entry as a draft](/concept/build-and-test/#preview-a-draft).
