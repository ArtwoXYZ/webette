# Everything is a folder

Open your site in the file manager. The folder that holds `webette.config.ts` is the **site folder**. It has room for your writing, your pictures and the templates that put them together.

```text
My journal/
├── webette.config.ts
├── _templates/
├── index/
│   └── 01 Welcome.md
├── About/
│   └── 01 Hello.txt
└── Posts/
    ├── 01 First light/
    │   ├── 01 Story.md
    │   └── 02 The pier.jpg
    └── 02 On the water/
        └── 01 Letter.md
```

## Read this folder

**About** contains a text file. It is an **entry**, a folder that becomes one page. Its address is `/about/`.

**Posts** contains other entries. It is a **collection**, a section of the site. Its index at `/posts/` can list First light and On the water. Give it any name that suits you.

**First light** contains two **blocks**, a story and an image. Both appear on the same page, at `/posts/first-light/`. The leading numbers set the order. The page title and address leave the numbers out.

## Make another page

Create `03 The return` next to `02 On the water`. Save a file called `01 Text.txt` in it. Click **Test** and open the new page. Move the folder to the top level and its address changes from `/posts/the-return/` to `/the-return/`.

## When a folder changes meaning

A collection can contain more collections. Once a folder contains a content file, webette treats it as an entry. Its subfolders become groups of blocks on that page. To give a collection an introduction, put the text in a separate `index` folder inside it.

The site folder itself is special. Files directly inside it do not make a page. The `index` folder holds your home page content. Names starting with `.` or `_` are set aside for the tool and the template.

See [Names and addresses](/reference/names-and-addresses/) for the full rules.
