## One entry and two indexes

webette creates two **indexes** automatically for this site. Your templates determine what they display.

- The **site index** serves as the home page. It will show a welcome message and a link to **My collection**.
- The **collection index** lists the entries in the collection. For now it will have just one link, **My entry**.

Follow that link to the third page, the one that displays the entry. Its text comes from the block `01 Text.md`.

The folder name `index` is reserved. At the top level of the site, an `index` folder adds blocks to the home page. Inside a collection, it adds blocks to that collection’s index.

You’ll need basic HTML and a terminal to follow this lesson.

## Install the engine

Install [Git](https://git-scm.com/install/) and [Bun](https://bun.sh/docs/installation). Open a terminal in an empty work folder and run these commands in order.

```sh
git clone https://tangled.org/artwo.xyz/webette
cd webette
bun install --frozen-lockfile
bun run packages/engine/src/cli.ts --version
```

The last command prints the engine version. If you already have an up-to-date clone, open a terminal in `webette` and start at `bun install`.

Keep the terminal in **webette** throughout the course. In your file manager or editor, create **my-site** next to **webette**. The path `../my-site` takes you from the repository to the site.

```text
work/
├── webette/     ← terminal here
└── my-site/     ← your files here
```

## Create two text blocks

The example paths start in `my-site`. Create each folder along the way and save the files as UTF-8. Start with the text block for the site index.

**`index/01 Welcome.md`**

```md
Welcome to my site.
```

Now create `My collection` and its first entry, `01 My entry`. Give the entry one text block. The template will use the entry name as the main heading, so start the headings in this block at `##`.

**`My collection/01 My entry/01 Text.md`**

```md
I’ve saved a corner of the kitchen for my seedlings.

## Supplies

A packet of seeds, some soil and **three pots**.
```

## Tell webette where to find the templates

A **template** is an HTML file with spaces for site data. In `webette.config.ts`, `templates.root` names the folder for these files. All paths in `templates.default` start there.

We chose `entry.hbs` for the entry layout. The line `"layout": "layout/entry.hbs"` assigns it that role. For a portfolio, you could name the file `project.hbs` and set `"layout": "layout/project.hbs"`.

**`webette.config.ts`**

```ts
export default {
  "site": {
    "title": "My site",
    "lang": "en"
  },
  "templates": {
    "root": "_templates",
    "assets": {
      "dir": "assets",
      "publicBase": "/assets"
    },
    "default": {
      "wrapper": "wrapper/wrapper.hbs",
      "layout": "layout/entry.hbs",
      "index": "layout/index.hbs",
      "notFound": "layout/not-found.hbs",
      "accessForbidden": "layout/access-forbidden.hbs"
    }
  },
  "tags": {
    "generatePages": false
  }
};
```

## Write the shared HTML

The **wrapper** surrounds every page. `{{site.title}}` reads the title you just set. Inside `main`, `{{> (lookup . "layoutName")}}` inserts the **layout**, the template webette picked for this page. Keep that line as written. `liveReloadScript` updates the preview when you save a file.

**`_templates/wrapper/wrapper.hbs`**

```hbs
<!doctype html>
<html lang="{{site.lang}}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{#unless (eq entry.route "/")}}{{displayName entry}} · {{/unless}}{{site.title}}</title>
</head>
<body>
  <a href="/">{{site.title}}</a>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

## Render the indexes and the entry

One layout handles both indexes. Double braces mark [Handlebars](https://handlebarsjs.com/guide/) expressions.

- On the home page, `blocks` supplies the welcome message. The loop over `collections` creates one link per collection.
- On the index for **My collection**, `collection` holds the current collection. The loop over `entries` creates one link per entry.

**`_templates/layout/index.hbs`**

```hbs
<h1>{{#if collection}}{{displayName collection}}{{else}}{{site.title}}{{/if}}</h1>
{{#each blocks}}{{{content.html}}}{{/each}}
<ul>
  {{#if collection}}
    {{#each entries}}<li><a href="{{route}}">{{displayName this}}</a></li>{{/each}}
  {{else}}
    {{#each collections}}<li><a href="{{route}}">{{displayName this}}</a></li>{{/each}}
  {{/if}}
</ul>
```

Inside `{{#each entries}}`, `this` refers to the current entry. `{{route}}` prints its address and the `{{displayName this}}` helper returns its title. With one entry, the loop creates a single link, `<a href="/my-collection/my-entry/">My entry</a>`.

The entry layout receives `entry` and its `blocks`. `{{#each blocks}}` walks through those blocks in order. Triple braces insert the HTML that webette rendered from Markdown. Use them only for content you trust. The [template context](/reference/template-context/#shared-context) lists the data available in each loop.

**`_templates/layout/entry.hbs`**

```hbs
<h1>{{displayName entry}}</h1>
{{#each blocks}}{{{content.html}}}{{/each}}
```

## Cover the error pages

The wrapper already links back home. The last two layouts give titles to missing pages and folders where the file listing is hidden.

**`_templates/layout/not-found.hbs`**

```hbs
<h1>Page not found</h1>
```

**`_templates/layout/access-forbidden.hbs`**

```hbs
<h1>Access denied</h1>
```

## Run a build

From `webette`, ask the engine to generate the site. This is called a **build**.

```sh
bun run packages/engine/src/cli.ts build ../my-site
```

Find both indexes and the entry in `my-site/_public`.

| HTML file | Contents | Layout |
| --- | --- | --- |
| `index.html` | Site index | `index.hbs` |
| `my-collection/index.html` | Collection index | `index.hbs` |
| `my-collection/my-entry/index.html` | **My entry** | `entry.hbs` |

Each address gets its own `index.html`. To tell which template produced the HTML, look at the role of the source folder.

## Browse the site

```sh
bun run packages/engine/src/cli.ts serve ../my-site --port 0
```

Open the address printed in the terminal. Follow **My collection**, then **My entry**. The heading comes from the entry name. The text block displays “three pots” in bold.

> [!TIP]
> If the build fails, check [your working directory](/reference/command-line/#choose-the-folder) and [the five template paths](/features/troubleshooting/#a-template-is-missing).

Leave the preview running to [find this entry in the data model](/concept/the-webette-model/#read-the-folder-structure).
