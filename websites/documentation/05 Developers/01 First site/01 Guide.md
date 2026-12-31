# Build a site from scratch

You’ll generate three pages from two Markdown files. From the home page you’ll be able to open **Articles**, then **My article**. You’ll write the templates for these pages. webette fills them with data from your folders.

You need basic HTML and a terminal. If you already have [the sample cartridge](/concept/start/#open-the-sample-cartridge), set it aside to compare files after the [lesson on templates](/developers/templates/#check-the-theme).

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

## Write the two texts

Every path above a snippet starts at `my-site`. Create the folders along the way and save each file as UTF-8. The first file holds the text on the home page.

**`index/01 Welcome.md`**

```md
Welcome to my site.
```

The second file goes two folders down. The folder name `01 My article` will supply the page title, so start your subheadings at `##`.

**`Articles/01 My article/01 Text.md`**

```md
I’ve saved a corner of the kitchen for my seedlings.

## Supplies

A packet of seeds, some soil and **three pots**.
```

## Tell webette where to find the templates

A **template** is an HTML file with spaces for site data. In `webette.config.ts`, `templates.root` names the folder for these files. All paths in `default` start there. We’ll use the same `assets` and `tags` settings when we make the cartridge.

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
      "layout": "layout/post.hbs",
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

## Show the list and the article

One layout handles two pages. On the home page, the loop over `collections` displays a link to **Articles**. Inside that section, `collection` exists and the loop over `entries` lists its articles. The double braces are [Handlebars](https://handlebarsjs.com/guide/) syntax.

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

Read `{{#each entries}}` as a loop. On each pass, `this` refers to one article. `{{route}}` prints its address and the `{{displayName this}}` helper returns its title. For our folders, the first pass creates the link `<a href="/articles/my-article/">My article</a>`. The [template context](/reference/template-context/#shared-context) tells you what data is available inside each loop.

A single page layout receives `entry` and its `blocks`. Our only block is a piece of text. The triple braces insert its rendered HTML. Use them only for content you trust.

**`_templates/layout/post.hbs`**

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

You should find these three pages in `my-site/_public`.

```text
index.html
articles/index.html
articles/my-article/index.html
```

## Browse the site

```sh
bun run packages/engine/src/cli.ts serve ../my-site --port 0
```

Open the local address printed in the terminal. Follow **Articles**, then **My article**. The folder supplied the page title. You should see “three pots” in bold. Leave the terminal running to [follow the text from the folder to the HTML](/concept/the-webette-model/#read-the-folder-structure).

Build failed? [Check the five template paths](/features/troubleshooting/#a-template-is-missing) and [your working directory](/reference/command-line/#choose-the-folder).
