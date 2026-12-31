# Add a title search

Type “other” on the **My site** home page to find **My other article**. The browser will filter titles without reloading the page. To make this work on a static host, prepare the list of titles at build time.

Start with [the sample site](/concept/start/#open-the-sample-cartridge) and [add the second article](/cookbook/write-a-first-post/#create-a-second-article). Check that both titles appear under **Articles**. Stop the preview.

## Choose what to publish

The plugin will create `articles.json` with two fields per article. Here’s what you’ll see after the build.

```json
[
  { "title": "My article", "route": "/articles/my-article/" },
  { "title": "My other article", "route": "/articles/my-other-article/" }
]
```

The browser needs the title to find a match and the address to make a link. The [full data model](/reference/model-and-history/#find-a-page) also includes paths on your computer and the original text. Keep it local.

## Write the list at build time

Create `_plugins/articles` and the following two files. The [onGeneratePages](/reference/write-a-plugin/#ongeneratepages) hook receives the whole site after webette has assigned the routes. One call can produce the entire list.

**`_plugins/articles/README.md`**

```md
**Name**: Title search
**Version**: 1.0.0
**Author**: webette
**License**: Apache-2.0

Publish titles and addresses from the Articles section.
```

**`_plugins/articles/articles.js`**

```js
export default {
  pluginId: "articles",
  async onGeneratePages(site, ctx) {
    const section = site.collections?.find(c => c.slug === "articles")
    const entries = section && !section.isUnlisted ? section.entries : []
    const articles = entries
      .filter(e => e.route && !e.isIndex && !e.isDraft && !e.isUnlisted)
      .map(e => ({ title: e.displayName || e.name, route: e.route }))

    await ctx.writeOutput("articles.json", JSON.stringify(articles))
  },
}
```

The filter skips indexes, drafts and [unlisted pages](/features/draft-ignore-and-unlisted/#share-a-page-by-address). When the section is missing or unlisted, the plugin writes an empty list. `displayName` picks up the title from `name.webt` if you set one.

In `webette.config.ts`, add this line after `export default {`. If a `plugins` array already exists, add the path to it.

```ts
plugins: ["_plugins/articles/articles.js"],
```

Start **Test** and open `_public/articles.json` in your editor. Check both titles before moving on to the browser. If the file is missing, [check how the plugin loads](/features/troubleshooting/#the-plugin-does-nothing).

## Add the search field to the home page

In `_templates/layout/index.hbs`, place the following snippet just **before** `{{#menu}}`. This part of the [layout only runs on the home page](/developers/templates/#share-the-partial-between-layouts).

```hbs
<search hidden data-articles>
  <label>Find an article <input type="search"></label>
  <p role="status"></p>
  <ul></ul>
</search>
<script src="{{asset 'search.js'}}" defer></script>
```

The field starts out hidden. Visitors can still use the menu if the browser can’t load the list.

## Filter in the browser

Add this file to your theme. It loads the list once when the page opens. Each keystroke calls `update` to rebuild the links. The `key` function lets “cafe” match “Café”. Using `textContent` keeps titles in plain text, even if they contain characters such as `<`.

**`_templates/assets/search.js`**

```js
const key = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

async function startSearch(area) {
  const response = await fetch("/articles.json")
  if (!response.ok) return
  const articles = await response.json()
  if (!articles.length) return

  const field = area.querySelector("input")
  const status = area.querySelector("p")
  const list = area.querySelector("ul")

  function update() {
    const query = key(field.value.trim())
    list.replaceChildren()
    status.textContent = ""
    if (!query) return

    for (const article of articles) {
      if (!key(article.title).includes(query)) continue
      const link = document.createElement("a")
      link.href = article.route
      link.textContent = article.title
      const item = document.createElement("li")
      item.append(link)
      list.append(item)
    }
    const count = list.children.length
    status.textContent = count ? "Results — " + count : "No matching titles."
  }

  field.addEventListener("input", update)
  update()
  area.hidden = false
}

const area = document.querySelector("[data-articles]")
if (area) startSearch(area).catch(() => { area.hidden = true })
```

## Check the results

1. Choose **Website** and return to the home page. Type `article`. You should see two links.
2. Replace the word with `other`. Only **My other article** remains. Open it and go back.
3. Try `winter`. You should see “No matching titles.” Clear the field to dismiss the message.
4. Add `unlisted.webt` in `Articles/02 My other article`. Wait for the build to finish. Only **My article** remains in `_public/articles.json`. Remove the file to restore the earlier list.

**To publish**, [prepare a copy](/cookbook/publish-a-folder/#prepare-a-copy) and check that `articles.json` sits next to `index.html`. **To share the project**, [list the plugin in the cartridge](/developers/cartridge/#describe-the-cartridge). Keep `search.js` in the theme assets.
