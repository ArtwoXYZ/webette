# Add a title search

A static site can offer search by title. At build time, a plugin writes a file that pairs each title with an address. In the browser, a theme script reads the file and filters the titles as the reader types.

The search field goes on the home page. Its results come from one collection. Here the `My collection` folder contains two entries, `01 My entry` and `02 My other entry`. Each has at least one text block.

Both sample entries are public and use their folder names as titles. On your site, replace `my-collection` with your collection’s [slug](/reference/glossary/#slug). Keep your own titles and drafts as they are.

## Choose what to publish

The [plugin](/reference/glossary/#plugin) will create `entries.json` with two fields per entry. Here’s what you’ll see after the build.

```json
[
  { "title": "My entry", "route": "/my-collection/my-entry/" },
  { "title": "My other entry", "route": "/my-collection/my-other-entry/" }
]
```

The browser needs the title to find a match and the address to make a link. The [full data model](/reference/model-and-history/#find-entries-and-indexes) also includes paths on your computer and the original text. Keep it local.

## Write the list at build time

Create `_plugins/entry-search` and the following two files. The [onGeneratePages](/reference/write-a-plugin/#ongeneratepages) hook receives the whole site after webette has assigned the routes. One call can produce the entire list.

**`_plugins/entry-search/README.md`**

```md
**Name**: Title search
**Version**: 1.0.0
**Author**: webette
**License**: Apache-2.0

Publish titles and addresses from My collection.
```

**`_plugins/entry-search/entry-search.js`**

```js
export default {
  pluginId: "entry-search",
  async onGeneratePages(site, ctx) {
    const collection = site.collections?.find(c => c.slug === "my-collection")
    const entries = collection && !collection.isUnlisted ? collection.entries : []
    const titles = entries
      .filter(e => e.route && !e.isIndex && !e.isDraft && !e.isUnlisted)
      .map(e => ({ title: e.displayName || e.name, route: e.route }))

    await ctx.writeOutput("entries.json", JSON.stringify(titles))
  },
}
```

The filter skips indexes, drafts and [unlisted entries](/features/draft-ignore-and-unlisted/#share-a-page-by-address). When the collection is missing or unlisted, the plugin writes an empty list. `displayName` picks up the title from `name.webt` if you set one.

In `webette.config.ts`, add this line after `export default {`. If a `plugins` array already exists, add the path to it.

```ts
"plugins": ["_plugins/entry-search/entry-search.js"],
```

Start **Test** and open `_public/entries.json` in your editor. Check both titles before moving on to the browser. If the file is missing, [check how the plugin loads](/features/troubleshooting/#the-plugin-does-nothing).

## Add the search field to the home page

In the home page layout, put this snippet where you want the search field to appear. If [both indexes share a layout](/developers/templates/#share-the-partial-between-layouts), use the branch that runs on the home page. In this example that’s just before `{{#menu}}` in `_templates/layout/index.hbs`.

```hbs
<search hidden data-entries>
  <label>Find an entry <input type="search"></label>
  <p role="status"></p>
  <ul></ul>
</search>
<script src="{{asset 'search.js'}}" defer></script>
```

The field starts out hidden. Visitors can still use the menu if the browser can’t load the list.

## Filter in the browser

Add this file to your theme. It loads the list once when the page opens.

Each keystroke calls `update` to rebuild the links. The `key` function lets “cafe” match “Café”. Using `textContent` keeps titles in plain text, even if they contain characters such as `<`.

**`_templates/assets/search.js`**

```js
const key = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

function message(area, text) {
  area.querySelector("label").hidden = true
  area.querySelector("p").textContent = text
  area.hidden = false
}

async function startSearch(area) {
  const response = await fetch("/entries.json")
  if (!response.ok) throw new Error(String(response.status))
  const entries = await response.json()
  if (!Array.isArray(entries)) throw new TypeError("entries.json")
  if (!entries.length) return message(area, "No entries to search yet.")

  const field = area.querySelector("input")
  const status = area.querySelector("p")
  const list = area.querySelector("ul")

  function update() {
    const query = key(field.value.trim())
    list.replaceChildren()
    status.textContent = ""
    if (!query) return

    for (const entry of entries) {
      if (!key(entry.title).includes(query)) continue
      const link = document.createElement("a")
      link.href = entry.route
      link.textContent = entry.title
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

const area = document.querySelector("[data-entries]")
if (area) {
  startSearch(area).catch(() => message(area, "Search is unavailable. Use the site menu."))
}
```

## Check the results

Start by opening `_public/entries.json`. The expected results depend on the titles **in that list**. If you renamed the first entry “My first seedlings” with `name.webt`, search for `seedlings` to find it. If the second entry is a draft, it should stay out of the list even during **Test**.

With the two sample titles above, try these checks.

1. Choose **Website** and return to the home page. Type `entry`. You should see two links.
2. Replace the word with `other`. Only **My other entry** remains. Open it and go back.
3. Try `winter`. You should see “No matching titles.” Clear the field to dismiss the message.
4. Add `unlisted.webt` in `My collection/02 My other entry`. Wait for the build to finish. Only **My entry** remains in `_public/entries.json`. Remove the file to restore the earlier list.

### When search returns nothing

| What you see | Where to look |
| --- | --- |
| The field and “No matching titles.” | The list has loaded. Search for part of a **title**. Block text isn’t searched. |
| “No entries to search yet.” | `entries.json` holds `[]`. Check the collection slug and the visibility of its entries. |
| “Search is unavailable.” | Open `/entries.json` on the site. Check that the file is accessible and contains a JSON array. |
| Only the menu | Check that the layout loads `search.js` and the browser runs it. |

**To publish**, [prepare a copy](/cookbook/publish-a-folder/#prepare-a-copy) and check that `entries.json` sits next to `index.html`. **To share the project**, [list the plugin in the cartridge](/developers/cartridge/#describe-the-cartridge). Keep `search.js` in the theme assets.
