# Add a menu and a stylesheet

Open the `my-site` folder you [created in the first lesson](/developers/first-site/). Your three pages already display text and links. Now you’ll add a menu to the home page, change the link color and display an image in the entry.

Together the templates, stylesheet and other files that give your pages their appearance make up the site’s **[theme](/reference/glossary/#theme)**.

All the files in this lesson live in `my-site/_templates`. Each snippet is a complete file.

## Create a partial

Open `layout/index.hbs` and `layout/entry.hbs`. Both use the same `{{#each blocks}}` loop to display text. Move the loop into a shared file called `blocks.hbs` so you can add support for images in one place.

A template that you call by name from another template is a [partial](/reference/glossary/#partial). You’ve already used this technique to [insert the right layout](/developers/first-site/#insert-the-right-layout) in the wrapper.

How do you choose between a paragraph, an image and a media player? The `type` field tells you what the current block contains.

In `{{#if (eq type "image")}}`, the `eq` helper compares that field with `"image"` and `if` uses the result.

Create the folder `partial`, singular, inside `_templates`. Add the following file to it.

**`_templates/partial/blocks.hbs`**

```hbs
{{#each blocks}}
  {{#if (eq type "markdown")}}
    {{{content.html}}}
  {{else if (eq type "text")}}
    <p class="text">{{content.raw}}</p>
  {{else if (eq type "image")}}
    {{#unless content.meta.renderedInline}}
      {{image this alt=name}}
    {{/unless}}
  {{else if (eq type "audio")}}
    <audio controls src="{{route}}" aria-label="{{name}}"></audio>
  {{else if (eq type "video")}}
    <video controls src="{{route}}" aria-label="{{name}}"></video>
  {{/if}}
{{/each}}
```

For an image, `unless` checks whether the text already displays it. If `content.meta.renderedInline` is `true`, the loop moves on.

Otherwise, [webette’s `image` helper](/reference/template-helpers/#images-and-assets) creates the HTML tag. `this` passes the block to the helper and `alt=name` uses the image name as its alternative text.

## Share the partial between layouts

In `{{> blocks}}`, `blocks` is the name of `partial/blocks.hbs` without its extension. The partial receives the [layout’s context](/reference/template-context/#read-data-inside-a-loop). Its `{{#each blocks}}` loop reads the list of blocks in that context.

Replace both layouts. On the entry page, the back link appears only when the entry belongs to a collection.

When you make a cartridge, label [drafts](/features/draft-ignore-and-unlisted/#keep-a-draft) in the preview. On the entry page, `{{#if entry.isDraft}}` shows **Draft** above the title when the folder contains `draft.webt`.

**`_templates/layout/entry.hbs`**

```hbs
<article>
  {{#if collection}}
    <a href="{{collection.route}}">← {{displayName collection}}</a>
  {{/if}}
  {{#if entry.isDraft}}<p class="draft">Draft</p>{{/if}}
  <h1>{{displayName entry}}</h1>
  {{> blocks}}
</article>
```

On a collection index, `{{#each entries}}` lists the entries with their summaries. Inside the loop, `{{#if isDraft}}` adds the same label next to the link.

On the home page, the [`menu` helper](/reference/navigation-plans/#automatic-menu) combines top-level entries and collections. Here we display only that first level.

**`_templates/layout/index.hbs`**

```hbs
<h1>
  {{#if collection}}
    {{displayName collection}}
  {{else}}
    {{site.title}}
  {{/if}}
</h1>
{{> blocks}}
{{#if collection}}
  {{#each entries}}
    <h2>
      <a href="{{route}}">{{displayName this}}</a>
      {{#if isDraft}}<span class="draft">Draft</span>{{/if}}
    </h2>
    {{#if description}}<p>{{description}}</p>{{/if}}
  {{/each}}
{{else}}
  {{#menu}}
    <ul>
      {{#each items}}
        <li>
          <a href="{{route}}">
            {{#if entry}}{{displayName entry}}{{else}}{{displayName collection}}{{/if}}
          </a>
          {{#if entry.isDraft}}<span class="draft">Draft</span>{{/if}}
        </li>
      {{/each}}
    </ul>
  {{/menu}}
{{/if}}
```

## Link the CSS in the wrapper

Keep the structure of the [site wrapper](/developers/first-site/#put-the-wrapper-together). Add a header and a link to the style sheet.

The style sheet is one of the theme’s [assets](/reference/glossary/#asset). The helper `{{asset 'style.css'}}` produces `/assets/style.css` using the [paths in the site configuration](/reference/site-configuration/#templates-and-assets).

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
  <link rel="stylesheet" href="{{asset 'style.css'}}">
</head>
<body>
  <header><a href="/">{{site.title}}</a></header>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

Create the `assets` folder inside `_templates`. In the file below, `--accent` colors the links in the content and the first stripe of the logo. The link in the header keeps the text color because of `header a { color: inherit; }`.

**`_templates/assets/style.css`**

```css
body {
  --ink: #1d312c;
  --accent: #ad3926;
  margin: 0 auto;
  max-width: 38rem;
  padding: 1.6rem 6vw 4rem;
  background: #fff8e9;
  color: var(--ink);
  font: 1.2rem/1.6 Georgia, serif;
  overflow-wrap: anywhere;
}
header {
  margin-bottom: 2rem;
  border-bottom: 2px solid;
  padding-bottom: 1rem;
  font: bold 1.1rem system-ui, sans-serif;
}
header a { color: inherit; text-decoration: none; }
header::before {
  content: "";
  display: inline-block;
  margin: 0 1.55rem 0 .2rem;
  width: .38rem;
  height: 1rem;
  background: var(--accent);
  box-shadow: .48rem 0 #e8a139, .96rem 0 #759e78;
  transform: skew(-20deg);
}
h1 { margin: .4em 0; font-size: clamp(2.4rem, 8vw, 4rem); line-height: 1.1; }
h2 { margin: 1.4em 0 .4em; font-size: 1.65rem; }
.draft {
  width: fit-content;
  padding: .2em .55em;
  border-radius: .25em;
  background: var(--ink);
  color: #fff8e9;
  font: bold .9rem/1.5 system-ui, sans-serif;
  vertical-align: middle;
}
a { color: var(--accent); text-underline-offset: .2em; }
ul { padding: 0; list-style: none; }
li { padding: .8rem 0; border-top: 1px solid; }
input, button {
  max-width: 100%;
  box-sizing: border-box;
  background: #fffdf6;
  color: inherit;
  font: inherit;
  padding: .3em .55em;
  border: 1px solid;
  border-radius: .2rem;
}
input[type="search"] { display: block; width: 100%; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.text { white-space: pre-wrap; }
img, video { max-width: 100%; height: auto; }
audio { max-width: 100%; }
```

## Check the theme

From the terminal in `webette`, start the preview again.

```sh
bun run packages/engine/src/cli.ts serve "/path/to/my-site" --port 0
```

1. On the cream home page, follow **My collection**, then **My entry**. The header should stay at the top of all three pages.
2. Add a photo, for example `My collection/01 My entry/02 Photo.jpg`. Check that it appears below the text. To move it, [place it inside the Markdown](/features/images/#place-the-photo-in-the-text).
3. If you inserted the picture in Markdown, remove the line you added. Then remove the test photo file and press **Ctrl+C** to stop the server.

![The entry after removing the photo, with the site header, My collection link, title and two paragraphs.](/assets/downloads/label-en.png)
