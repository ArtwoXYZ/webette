# Create the site theme

On [the site from the first lesson](/developers/first-site/#run-a-build), `index.hbs` and `entry.hbs` use the same loop to display text. Supporting images would mean editing that loop twice. Let’s move it into a shared file.

If `serve` is running, stop it with **Ctrl+C**. Paths below start at `my-site`. Each snippet is a complete file.

## Create a partial

A **partial** is a piece of a template you can call by name. Create the folder `partial`, singular, inside `_templates`. Put this file in it.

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

Each pass through the loop inspects one block. `eq` compares two values. For a picture, `image` produces the HTML tag. Both are [helpers](/reference/template-helpers/#images-and-assets) provided by webette. The `renderedInline` check avoids displaying a picture twice when the text already includes it.

## Share the partial between layouts

Replace the next two files. In the entry layout, `{{> blocks}}` passes the entry’s blocks to the partial. The back link appears only when the entry belongs to a collection.

**`_templates/layout/entry.hbs`**

```hbs
<article>
  {{#if collection}}
    <a href="{{collection.route}}">← {{displayName collection}}</a>
  {{/if}}
  <h1>{{displayName entry}}</h1>
  {{> blocks}}
</article>
```

On a collection index, `entries` holds the listed entries in that collection. On the home page, the [`menu` helper](/reference/navigation-plans/#automatic-menu) combines top-level entries and collections. Here we display only that first level.

**`_templates/layout/index.hbs`**

```hbs
<h1>{{#if collection}}{{displayName collection}}{{else}}{{site.title}}{{/if}}</h1>
{{> blocks}}
{{#if collection}}
  {{#each entries}}
    <h2><a href="{{route}}">{{displayName this}}</a></h2>
    {{#if description}}<p>{{description}}</p>{{/if}}
  {{/each}}
{{else}}
  {{#menu}}
    <ul>
      {{#each items}}
        <li><a href="{{route}}">
          {{#if entry}}{{displayName entry}}{{else}}{{displayName collection}}{{/if}}
        </a></li>
      {{/each}}
    </ul>
  {{/menu}}
{{/if}}
```

## Link the CSS in the wrapper

Replace the wrapper to add the header and the link to the stylesheet. `{{asset 'style.css'}}` produces `/assets/style.css` using the [paths in the site configuration](/reference/site-configuration/#templates-and-assets).

**`_templates/wrapper/wrapper.hbs`**

```hbs
<!doctype html>
<html lang="{{site.lang}}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{#unless (eq entry.route "/")}}{{displayName entry}} · {{/unless}}{{site.title}}</title>
  <link rel="stylesheet" href="{{asset 'style.css'}}">
</head>
<body>
  <header><a href="/">{{site.title}}</a></header>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

Create the `assets` folder inside `_templates`. Look at the two colors near the top of the file. Changing `--accent` updates the links in one place.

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
bun run packages/engine/src/cli.ts serve ../my-site --port 0
```

1. On the cream home page, follow **My collection**, then **My entry**. The header should stay at the top of all three pages.
2. Add a photo, for example `My collection/01 My entry/02 Photo.jpg`. Check that it appears below the text. To move it, [place it inside the Markdown](/features/images/#place-the-photo-in-the-text).
3. Remove the test photo and press **Ctrl+C** to stop the server.

![The entry after removing the photo, with the site header, My collection link, title and two paragraphs.](/assets/downloads/label-en.png)

Compare your files with [My site (ZIP)](/assets/downloads/my-site.zip). It’s the same theme, ready to open in the console. Next, [calculate the reading time](/developers/plugin/#choose-a-hook) before rendering the entry.
