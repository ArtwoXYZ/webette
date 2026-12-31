# Add a page to the menu

Keep the `my-site` folder from the [first lesson](/concept/start/#open-the-sample-cartridge). If the preview has stopped, press **Test**, then **Website**. The home page already has a link to **Articles**. Let’s add **My page** beside it.

## Create My page

1. Press **Folder** while Test is running. Create a folder called `My page` next to `Articles` and `index`.
2. In your text editor, create a file and write the sentence below.
3. Save it as `01 Text.md` inside `My page`. If the editor asks for a file type, choose **All files** to keep it from adding `.txt`.

```md
You can reach me at hello@example.org.
```

Open **My page** from the home page. The folder supplies the title. The file supplies the sentence. The address in the browser ends in `/my-page/`. This cartridge builds its menu from the folders automatically.

## Check the file name

The full name matters. In `01 Text.md`, the `01` sets the order, a space separates the number from the name, and `.md` tells webette to read [Markdown](/features/augmented-markdown/#write-text).

If you see `01 Text.md.txt`, remove the final `.txt`. In TextEdit, switch to plain text before saving. If your computer hides the end of the name, check the file’s properties. The same rule applies to `description.webt` and `draft.webt` in the next lessons.

## Read a path

In this manual, `My page/01 Text.md` means “open the My page folder, then open 01 Text.md”. Always start at the **site folder**, the one containing `webette.config.ts`.

```text
my-site/
├── index/
│   └── 01 Welcome.md
├── My page/
│   └── 01 Text.md
├── Articles/
│   └── 01 My article/
│       └── 01 Text.md
├── _templates/
└── webette.config.ts
```

This view leaves out the packaging files. Both files called `01 Text.md` belong to the page that holds them.

## One page or a section?

- **My page** contains text directly. It’s an **entry**, a page with its own address. Put a second file called `02 More.md` in it. The text appears below the first paragraph on the same page. Each file forms a **block**.
- **Articles** contains folders of pages. It’s a **collection**. The address `/articles/` lists its pages.
- **index** holds the text on the home page. To add an introduction above the list of articles, [create an index inside Articles](/features/navigation-and-indexes/#introduce-a-section).

> If a text file lands directly in `Articles`, the section becomes a page. Its subfolders appear together on that page. [Restore the list of articles](/features/troubleshooting/#all-articles-appear-on-one-page).

Now [add a second article](/cookbook/write-a-first-post/#create-a-second-article) inside the existing section.
