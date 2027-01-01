# Webette Glossary

This document defines the main terms used in Webette.

---

## Webette

A simple and extensible static site generator.
Webette reads a **site** folder, applies **plugins** and **templates**, then generates static files ready to be served.

---

## Words for people

What webette says to the people who use it, on webette.org, in the app and
in the documentation home page. Each word names something they can see.

- **Site folder**: the folder that holds a whole site. Say it instead of
  "site root" in anything a user reads.
- A **collection** groups **entries**. An **entry** contains **blocks**.
  An **index** can have its own blocks. A **template** renders these data
  into HTML. Use **page** for what someone opens in a browser.
- **Test** opens a temporary preview that refreshes as you edit. The CLI
  command is `serve`. Drafts are visible by default.
- **Build** writes the complete site for visitors into `_public/` by default.
  The CLI command is `build`.
- **Publish** checks the last build and sends it to a prepared server over SFTP.
- A **starter** is a ready-made site folder to begin from. Its **cartridge**
  is the ZIP you insert in the console, with a label, the site and any
  plugins it needs. A **site guide** is a set of private instructions
  you can read in Settings.

In English, use “Your folders already know what your website wants to be.”
In French, use “Ce sont vos dossiers qui organisent votre site web.”

---

## From folders to pages

Use the same concepts for the first lesson, a cartridge guide and a
plugin reference. Keep technical terms such as `hook`, `layout` and
`template` recognizable in French.

| English | French | Example in the manual |
| --- | --- | --- |
| Collection | Collection | `My collection` or `Ma collection` |
| Entry | Entrée | `01 My entry` or `01 Mon entrée` |
| Block | Bloc | `01 Text.md` or `01 Texte.md` |
| Index | Index | The home page or the list of entries in a collection |
| Page | Page | The HTML at a public address |

An author can call a collection `Projects` and an entry `01 Posters`. A
blog article and a portfolio project are two uses of an entry. When
explaining the model, name the role first and give the example second.

Distinguish a chosen name from a reserved name like `index` and a
configurable path like `templates.default.layout`. In the manual that
path is `layout/entry.hbs`. Another theme can use `layout/project.hbs`.
Show where to change it. A site with one collection, one entry and two
automatic indexes can produce three HTML pages.

---

## Site root

The root folder of a Webette site.

It typically contains:

- the **site configuration** file (e.g. `webette.config.ts`);
- **collection** folders and top-level **entries**;
- the **templates** folder (e.g. `_templates/`);
- and optionally some internal folders (logs, cache, etc.).

---

## Collection

A folder containing entries or other collections. Content files inside a folder make it an entry. Put a collection introduction in a separate `index` folder.

Possible examples of collections (all valid):

- `blog/`
- `notes/`
- `photos/`
- `recipes/`
- `videos/`

Webette does not reserve names like `posts/` or `pages/`.
**Any** collection is defined by its folder: it is simply a choice made by the user or the theme.

A collection’s behavior (sorting, templates, etc.) is defined in the **site configuration**.

Each collection also carries:

- an ID derived from its slug (short, prefixed `col__`, suffixed on collision);
- a slug (a unique key across all collections, used for history files and template settings);
- a route (the public address, unique among siblings). Two branches may each have a `photos` folder. When a collection’s local segment differs from its global slug, `routeSlug` holds that segment. Link with `route`, which includes any configured address;
- a POSIX `path` relative to the site root.

---

## Build output directory (`outputDir`)

The folder where generated HTML and copied/generated assets are written.

- Absolute path: `<site root>/<build.outputDirName>` (default `_public`)
- Contains: one `index.html` per entry, plus media assets (`assets/images`, `assets/audio`, `assets/video`)

---

## Public model (`ctx.publicModel`)

The listed collections and entries in a render, with their routes,
metadata, media and the passages selected by the theme. Plugins share
this read-only view after rendering. When `site.publicModel` is true,
webette also writes it to `webette.json` at the root of the output.
See [what is shared](privacy.md#what-goes-into-webettejson).

## Model export directory (`exportDir`)

Export of the in-memory model.

- A full build uses `<site root>/<logging.dirName>/build/model/` (default `.webette/build/model/`).
- Contains: `site.json` (site/config + collections + entry summaries) plus one file per entry (`entries/<collection>/<entry>.json`, `root-entries/<entry>.json` for root entries, `indexes/root.json` and `indexes/collections/<collection>.json` for index folders), each carrying `createdAt`, `updatedAt`, and a `fingerprint` on site/collections/entries/blocks
- `--export-model-only` and `--skip-content` write to `.webette/export/` and leave the full build alone. A preview keeps its own model beside its temporary pages.

---

## Entry

An item of content represented by a folder, either inside a collection
or directly in the site folder. The folder supplies its name and holds
its **blocks**. An entry normally has its own route. Templates can also
show it on a collection index or combine several entries on one page.

Each entry also carries:

- an ID derived from its slug (short, prefixed `ent__`, suffixed on collision within the collection);
- a slug (dash-separated, deduplicated within the collection);
- a POSIX `path` relative to the site root.

---

## Block

One part of an **entry** or **index**. A file can supply text, media or
other data. A folder inside an entry can group blocks.

Examples (unknown formats fall back to `unclassified` until a plugin handles them):

- `my text.md`: main Markdown content;
- `01-image.png`: associated image;
- `my-notes.txt`: treated as Markdown by default (set `markdown.treatTxtAsMarkdown = false` in tool or site config to keep plain text);
- `02-meta.json`: additional data kept as `unclassified`;
- any other format supported by **block plugins**.

Plugins can define how blocks are read, parsed, and integrated into templates.

Each block also carries:

- an ID derived from its slug (short, prefixed `blk__`, suffixed on collision within the entry);
- a slug (dash-separated, deduplicated within the entry);
- a POSIX `path` relative to the site root;
- a `type` hint (folder, markdown, text, image, video, audio, or unclassified).

---

## Automatic Index Pages

Pages generated by Webette when `build.generateIndex=true`:

- **Root Automatic Index Page**: `/index.html` (can list collections and top-level entries)
- **Collection Automatic Index Page**: `/<collection>/index.html` (lists entries)

These pages use the **index layout** (`templates.default.index` or overrides).

---

## Index folder

An `index` folder inside the site or a collection supplies blocks for the automatic index at that level. Choose its layout under `templates.custom.index`. The folder has no separate public page.

---

## Navigation Plan (`navigation.webt`)

A special block that defines an ordered list of collections and/or entries.  
It is **data**, not UI: templates read `content.data.items` to render it.

If the file is empty (or only `name:`), Webette expands it into a full Navigation Plan (each collection followed by its entries).  
If you add `mode: collection` before any items, Webette expands into a **single** collection.  
Use `collection: current` (or a collection name/slug) to pick which collection is expanded.

Optional header options (before any items):
- `hide collections: true|false` hides collection items (entries are promoted).
- `hide entries: true|false` hides entry items.
- `collections link: true|false` toggles links for collection items.
- `entries link: true|false` toggles links for entry items.
When a link is disabled, the item exposes `link: false` for templates.

---

## Site Menu (Navigation UI)

The visual output (menu/sidebar/TOC) rendered by templates **from a Navigation Plan**.  
This is not a Webette block: it’s a theme/UI concept.

---

## Route

The public path for a page or an asset. For example, `blog/01-welcome/` becomes `/blog/welcome/`. Top-level entries use `/entry-slug/`. A collection can have a route override. Media resolvers give copied files their own public routes. Ordinary text blocks belong to a page and need no public path of their own.

---

## Entry sorting

Generic rule for sorting entries within a collection:

1. If the name begins with a **number** (e.g. `01-`, `10-`, `1`, `001`), that number is used for ordering.
2. If not, or in case of equality, alphabetical order is used.

The same default applies to collections and blocks. The `sorting` section can change the order for each kind of item.

---

## Site configuration (`webette.config.ts`)

A file describing how Webette should interpret the site.

It defines, for example:

- the site’s title, language, and metadata;
- overrides for discovered collections, sorting and templates;
- the theme / layouts used;
- the **plugins** to activate and their settings.

This is the configuration of the **site**, not of the Webette tool itself.

---

## Tool configuration (environment)

  A configuration file dedicated to Webette as a tool (`webette.tool.ts`).

It can contain, for example:

- the default language for logs;
- the minimum log level (`debug`, `info`, etc.);
- the name of the folder used for logs inside the site (e.g. `.webette`);
- other global options related to the CLI or runtime.

This is the configuration of the **tool**, shared between multiple sites if needed, and distinct from `webette.config.ts`.
