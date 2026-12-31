# Create a top-level entry

A contact page can have its own link in the menu beside **My collection**.

To create it, add a **top-level entry** directly in the site folder. We’ll call it **My page** in this example.

Reopen [the sample site](/concept/start/#come-back-tomorrow). If the preview has stopped, press **Test**, then **Website**.

## Create My page

1. Press **Folder** in the console. In `my-site`, create a folder called `My page` next to `My collection` and `index`.
2. Write the sentence below in a plain text editor. In TextEdit, switch to plain text before typing.
3. Save the file as `01 Text.md` inside `My page`. If the editor asks for a file type, choose **All files**.

```md
You can reach me at hello@example.org.
```

> [!NOTE]
> `01 Text.txt` works too. By default, webette reads `.txt` files as [Markdown](/features/augmented-markdown/#write-text).

Open **My page** from the home page.

The folder gives the [entry](/reference/glossary/#entry) its title. The file supplies its first **[block](/reference/glossary/#block)**, the one with your contact details. The address in the browser ends in `/my-page/`.

## Check the file name

Look at `01 Text.md`. The number `01` sets the block’s position. `Text` is its name. The ending, `.md`, is the file **extension**.

Some editors add `.txt` to the name you typed. If you end up with `01 Text.md.txt`, the text will still appear. You can remove the final `.txt` to match the name used in this manual.

To see the full file name, right-click the file and choose **Properties** or **Get Info**. This is especially useful for settings files whose names must end in `.webt`.

## Read a path

The [path](/reference/glossary/#path) `My page/01 Text.md` tells you where to find the block.

Start in the **[site folder](/reference/glossary/#site-folder)**, the one containing `webette.config.ts`. Open `My page`, then `01 Text.md`. Here are the files we’re working with in `my-site`.

```text
my-site/
├── index/
│   └── 01 Welcome.md
├── My page/
│   └── 01 Text.md
├── My collection/
│   └── 01 My entry/
│       └── 01 Text.md
├── _templates/
└── webette.config.ts
```

The two blocks called `01 Text.md` belong to different entries. Editing the block in **My page** leaves the one in **My entry** unchanged.

## Add a block or an entry?

In `My page`, create `02 More.md` and write “I reply on Wednesdays.” Save the file. The sentence appears below the first one at the same address. **My page** is now an entry with two blocks.

To give another text its own address, give it a folder of its own. In `My collection`, you’ll [create a second entry](/cookbook/write-a-first-post/#create-a-second-entry) beside `01 My entry`.

> [!TIP]
> To write an introduction above the list of entries, put the block [in `My collection/index`](/features/navigation-and-indexes/#introduce-a-collection). A text block directly in `My collection` would turn the collection into an entry.
