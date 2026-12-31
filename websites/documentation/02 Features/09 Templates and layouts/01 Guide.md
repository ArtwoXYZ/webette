# Edit a theme

Open an entry and then its collection index. Both pages share a header, while their titles and content change. Start by identifying which part of the HTML you want to edit.

## Find the right template

In [webette.config.ts](/reference/site-configuration/#templates-and-assets), `templates.root` locates the theme files. The paths below come from the [course](/developers/templates/). A [template](/reference/glossary/#template) is a `.hbs` file that webette fills with site data. Together these files, the CSS and other assets make up the [theme](/reference/glossary/#theme).

| I want to change… | File in this theme |
| --- | --- |
| The header on every page | `wrapper/wrapper.hbs`, the shared [wrapper](/reference/glossary/#wrapper) |
| The entry list or home page | `layout/index.hbs`, the [layout](/reference/glossary/#layout) for indexes |
| The entry heading and back link | `layout/entry.hbs`, also used for top-level entries |
| The audio player wherever it appears | `partial/blocks.hbs`, a [partial](/reference/glossary/#partial) both layouts reuse |
| The link color | `assets/style.css`, the stylesheet |

## Title and description

To show the [title from name.webt and the summary from description.webt](/features/names-and-descriptions/), replace the heading in the entry layout with this snippet.

```hbs
<h1>{{displayName entry}}</h1>
{{#if entry.description}}
  <p>{{entry.description}}</p>
{{/if}}
```

The helper uses `entry.displayName` first, then `entry.name` if the author gave no title. The condition avoids an empty paragraph. On a collection index, use `{{displayName collection}}` for the title.

## Add the collection name to an entry heading

We want to show the collection name before the entry title whenever the entry belongs to one. The [Handlebars condition](/reference/handlebars/#choose-between-two-cases) `{{#if collection}}` does that. It ends at `{{/if}}`.

In `_templates/layout/entry.hbs`, replace the heading with this snippet.

```hbs
<h1>
  {{#if collection}}{{displayName collection}} · {{/if}}
  {{displayName entry}}
</h1>
```

For example, the heading for **My entry** inside **My collection** now reads **My collection · My entry**.

For a top-level entry, `collection` is absent. Only the entry title appears.

## Change the link color

In `_templates/assets/style.css`, replace `--accent: #ad3926;` with `--accent: #275b92;`.

Save and check the **My collection** link on the home page. Other links that use the same color have changed too.

## Respond to a click in the browser

The build finishes before a reader visits the site. To give readers a button that enlarges the text, load a script on the page itself.

Add these two lines before `<main>` in the [wrapper](/reference/template-context/#wrapper).

```hbs
<button hidden data-reading aria-pressed="false">Large text</button>
<script src="{{asset 'reading.js'}}" defer></script>
```

Save this script in `_templates/assets/reading.js`.

```js
const button = document.querySelector("[data-reading]")
if (button) {
  button.hidden = false
  button.addEventListener("click", () => {
    const large = button.getAttribute("aria-pressed") !== "true"
    button.setAttribute("aria-pressed", String(large))
    document.body.style.fontSize = large ? "1.5rem" : ""
  })
}
```

Click **Large text**. Paragraphs inherit the new `body` size. In the course theme, headings with sizes in `rem` stay the same. A second click restores the original size.

The choice lasts for the current page. Follow a link to another page and the original size returns. If the script is missing, the button stays hidden.

> [!NOTE]
> `reading.js` runs in the browser. You can publish the site with this script. Sharing it as a cartridge requires format 2, which also requires a plugin. If the site has none, [share a regular archive](/reference/cartridge-format/#share-a-site-without-plugins).
