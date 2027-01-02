## One entry and two indexes

webette creates two [indexes](/reference/glossary/#index) automatically for this site. Your templates determine what they display.

- The **site index** serves as the home page. It will show a welcome message and a link to **My collection**.
- The **collection index** lists the entries in the collection. For now it will have just one link, **My entry**.

Follow that link to the third [page](/reference/glossary/#page), the one that displays the entry. Its text comes from the block `01 Text.md`.

The folder name `index` is reserved. At the top level of the site, an `index` folder adds blocks to the home page. Inside a collection, it adds blocks to that collection’s index.

You’ll need basic HTML and a terminal to follow this lesson. Dotted underlines mark terms in the [glossary](/reference/glossary/).

## Install the engine

Install [Git](https://git-scm.com/install/) and [Bun](https://bun.sh/docs/installation). Open a terminal in an empty work folder and run these commands in order.

```sh
git clone https://tangled.org/artwo.xyz/webette
cd webette
bun install --frozen-lockfile
bun run packages/engine/src/cli.ts --version
```

The last command prints the [engine](/reference/glossary/#engine) version. If you already have an up-to-date clone, open a terminal in `webette` and start at `bun install`.

Keep the terminal in **webette** throughout the course. Create an empty **my-site** folder alongside the repository in the same work folder. Its path from the repository is `../my-site`.

If you’ve taken the no-code course, keep your first site separate. Here you’ll write the files that came with the cartridge too.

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

Now create `My collection` and its first entry, `01 My entry`. Give the entry one text block.

The template will use the entry name as the main heading, so start the headings in this block at `##`.

**`My collection/01 My entry/01 Text.md`**

```md
I’ve set aside a corner of the kitchen for my seedlings.

## My heading

A packet of seeds, some soil and **three pots**.
```

These three lines of text make up a single **block**. The line `## My heading` creates a heading inside it. The main title will come from the entry folder.

## Tell webette where to find the templates

A [template](/reference/glossary/#template) describes how to turn site data into HTML. The template that arranges the content of a particular kind of page is its [layout](/reference/glossary/#layout).

In `webette.config.ts`, `templates.root` names the folder for these files. All paths in `templates.default` start there.

Here, `"layout": "layout/entry.hbs"` tells webette to use `_templates/layout/entry.hbs` for entries. You choose the file name. If you call it `article.hbs`, change the setting to `"layout": "layout/article.hbs"` too. To follow the lessons, keep the names below.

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

## Read a line of Handlebars

You just gave your site a title in the configuration. How do you put it at the top of every page?

A `.hbs` file mixes HTML with [Handlebars expressions](/reference/handlebars/). When webette builds the page, Handlebars replaces each expression in double braces with its value.

| In the template | In the HTML |
| --- | --- |
| `<a href="/">{{site.title}}</a>` | `<a href="/">My site</a>` |

Read `site.title` from left to right. Start with the `site` object and look up its `title`. You can use `site.lang` to get the language in the same way.

**Where do those names come from?** webette passes data about the page to Handlebars. This is the [context](/reference/glossary/#context). You can look up the [fields available on each kind of page](/reference/template-context/#shared-context).

> [!NOTE]
> webette includes Handlebars. For more on the language, see the [official Handlebars guide](https://handlebarsjs.com/guide/).

## Render the indexes and the entry

### Show the title and blocks of an entry

Start with the page for **My entry**. Its layout receives the entry as `entry` and the list of its blocks as `blocks`.

`{{displayName entry}}` calls a function that webette provides, called a [helper](/reference/glossary/#helper). The space separates the helper name, `displayName`, from its argument, `entry`. Here the result is **My entry**.

To show the blocks, open a [loop](/reference/handlebars/#loop-over-a-list) with `{{#each blocks}}` and close it with `{{/each}}`. Handlebars repeats the lines between them once for each block.

Inside the loop, `content.html` holds the HTML for the Markdown block. The triple braces in `{{{content.html}}}` tell Handlebars to keep the tags intact.

**`_templates/layout/entry.hbs`**

```hbs
<h1>{{displayName entry}}</h1>
{{#each blocks}}
  {{{content.html}}}
{{/each}}
```

In our text, webette turns `**three pots**` into `<strong class="webt-md">three pots</strong>`. The browser displays **three pots** in bold.

Double braces would show the tags on the page. Use double braces for text and [save triple braces for trusted HTML](/reference/handlebars/#insert-html).

### Create a link for each entry

Read `{{#each entries}}` as “for each entry in the collection”.

In `index.hbs`, you only need to write the HTML for one link. The loop repeats it for each entry in **My collection**.

```hbs
{{#each entries}}
  <li><a href="{{route}}">{{displayName this}}</a></li>
{{/each}}
```

On each pass, `this` refers to the current entry. `{{route}}` gives its address and `{{displayName this}}` its title.

With just one entry, the loop produces a single line of HTML.

```html
<li><a href="/my-collection/my-entry/">My entry</a></li>
```

What if you need the site title here? The [template context](/reference/template-context/#read-data-inside-a-loop) explains how to reach the page data from inside the loop.

### Tell the two indexes apart

The home page and the list of entries share a file. Use [the Handlebars `if` helper](/reference/handlebars/#choose-between-two-cases) to decide what to show.

- `{{#if collection}}` starts the section for a collection. Show its title and its entries.
- `{{else}}` starts the other case, the home page. Show the site title and the list of collections.
- `{{/if}}` ends the condition.

The loop over `blocks` shows the welcome message on the home page. The index of **My collection** has no blocks yet.

**`_templates/layout/index.hbs`**

```hbs
<h1>
  {{#if collection}}
    {{displayName collection}}
  {{else}}
    {{site.title}}
  {{/if}}
</h1>
{{#each blocks}}
  {{{content.html}}}
{{/each}}
<ul>
  {{#if collection}}
    {{#each entries}}
      <li><a href="{{route}}">{{displayName this}}</a></li>
    {{/each}}
  {{else}}
    {{#each collections}}
      <li><a href="{{route}}">{{displayName this}}</a></li>
    {{/each}}
  {{/if}}
</ul>
```

## Write the shared HTML

The two layouts describe what changes from page to page. The [wrapper](/reference/glossary/#wrapper) holds the HTML they share, from `<!doctype html>` to `</html>`.

### Insert the right layout

Handlebars can insert another template where you put `>`. A template you call this way is a [partial](/reference/glossary/#partial).

For example, `{{> entry}}` would always insert `entry.hbs`. On the home page we need `index.hbs` instead. webette supplies the name to use in `layoutName`.

Read `{{> (lookup . "layoutName")}}` from the inside out.

1. The dot `.` stands for the current context. `lookup` reads the value of `layoutName` from it.
2. The parentheses tell Handlebars to evaluate this call first. On the page for **My entry**, it returns `entry`.
3. `>` inserts the `entry` partial into `<main>`. On both indexes, it inserts the `index` partial.

[See how webette matches names to files](/reference/handlebars/#insert-a-partial).

### Give the browser tab a title

On the home page the tab should say **My site**. On the entry page we want **My entry · My site**.

Read `{{#unless (eq entry.route "/")}}` starting with the [parentheses](/reference/handlebars/#pass-a-result-to-another-helper).

- The webette helper `eq` checks whether the address is `/`.
- If the answer is no, the Handlebars helper `unless` shows the entry title and the middle dot.
- `{{/unless}}` closes the condition.

The site title comes after the condition, so it always appears.

Where does `entry` come from on an index? On the home page, webette uses the entry from the `index` folder and sets its route to `/` for rendering. The condition therefore skips its name.

**My collection** has no `index` folder. For its automatic index, webette gives the wrapper an `entry` object with the collection name and address. The tab reads **My collection · My site**.

### Put the wrapper together

The last expression, `{{{liveReloadScript}}}`, lets webette refresh the preview when you save a file.

**`_templates/wrapper/wrapper.hbs`**

```hbs
<!doctype html>
<html lang="{{site.lang}}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>
    {{#unless (eq entry.route "/")}}
      {{displayName entry}} ·
    {{/unless}}
    {{site.title}}
  </title>
</head>
<body>
  <a href="/">{{site.title}}</a>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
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

From `webette`, ask the engine to generate the site. This is called a [build](/reference/glossary/#build).

```sh
bun run packages/engine/src/cli.ts build ../my-site
```

> [!CHECK]
> If the build fails, check [your working directory](/reference/command-line/#choose-the-folder) and [the five template paths](/features/troubleshooting/#a-template-is-missing).

Find both indexes and the entry in `my-site/_public`.

| HTML file | Contents | Layout |
| --- | --- | --- |
| `index.html` | Site index | `index.hbs` |
| `my-collection/index.html` | Collection index | `index.hbs` |
| `my-collection/my-entry/index.html` | **My entry** | `entry.hbs` |

These three files are the pages to visit. You’ll also find `404.html`. Open it to compare the page heading, **Page not found**, written in the layout, with the tab title, **Not found · My site**, written by the wrapper.

The name “Not found” comes from the `entry` object the engine provides for this error. [Customize the tab title on an error page](/reference/template-context/#customize-the-tab-title).

## Browse the site

```sh
bun run packages/engine/src/cli.ts serve ../my-site --port 0
```

Open the address printed in the terminal. Follow **My collection**, then **My entry**. The heading comes from the entry name. The text block displays “three pots” in bold.

### Compare the model and the page

Find `blocks` in `.webette/build/model/entries/my-collection/my-entry.json`. The first block holds the Markdown in `content.raw` and the paragraph ready for display in `content.html`.

In the original `01 Text.md`, replace `**three pots**` with `**four pots**`. The bold text on the entry page changes. The link in the collection keeps its title. You’ve edited a block without changing the name of the entry it belongs to.

Restore “three pots” and stop the preview with **Ctrl+C**.
