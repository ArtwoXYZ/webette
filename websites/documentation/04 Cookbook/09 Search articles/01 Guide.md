# Add a title search

You’ll add a search field to the home page of **My site**. Typing `entry` will find **My entry** and **My other entry**. Readers can follow a title to open its page.

## Find the collection in webette.json

Open the **My site** cartridge with the [two entries in My collection](/cookbook/write-a-first-post/#create-a-second-entry). If the second entry is still a draft, remove `draft.webt` for this exercise. Put it back before publishing if the entry is unfinished.

Under **Settings → Site settings → Site details**, turn on [**Share site data for search and filters**](/reference/site-settings/#search-and-filters), then press **Save**.

Press **Test**, then **Website**. Add `webette.json` after the final `/` in the home page address. Open that address in your browser.

You’re looking at the [public model](/reference/model-and-history/#the-public-model) for your site. Under `collections`, look for `my-collection`. That’s the [slug](/reference/glossary/#slug) for **My collection**. Its `entries` list gives you each entry’s title (`name`) and link address (`route`).

webette has already gathered the data you need. The next step is to display the results in your theme.

## Add the search field to the home page

Open `_templates/layout/index.hbs`. In the [manual’s theme](/developers/templates/#share-the-partial-between-layouts), put this snippet just before `{{#menu}}`. The field will appear above the home page menu.

```hbs
{{#if site.publicModel}}
  <search hidden data-entries>
    <label>Find an entry <input type="search"></label>
    <p role="status"></p>
    <ul></ul>
  </search>
  <script src="{{asset 'search.js'}}" defer></script>
{{/if}}
```

The `{{#if site.publicModel}}` condition follows your choice in the console. The `hidden` attribute keeps the field out of sight until the script has found the collection. If the file is unavailable, readers can still use the menu.

## Filter titles in the browser

Create this file in the theme’s `assets` folder. To search a different collection, replace `my-collection` with its slug.

**`_templates/assets/search.js`**

```js
const key = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

async function startSearch(area) {
  const response = await fetch("/webette.json", { cache: "no-cache" })
  if (!response.ok) return

  const model = await response.json()
  const collection = model.collections.find(c => c.slug === "my-collection")
  if (!collection?.entries.length) return

  const field = area.querySelector("input")
  const status = area.querySelector("p")
  const list = area.querySelector("ul")

  function update() {
    const query = key(field.value.trim())
    list.replaceChildren()
    status.textContent = ""
    if (!query) return

    for (const entry of collection.entries) {
      if (!key(entry.name).includes(query)) continue
      const link = document.createElement("a")
      link.href = entry.route
      link.textContent = entry.name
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
if (area) startSearch(area).catch(() => { area.hidden = true })
```

The browser loads `webette.json` once when the page opens. Each time you type a letter, `update` builds a new list of links. The `key` function removes accents and converts text to lowercase, so you can find “Café” by typing `cafe`.

## Check the results

Return to the home page in the preview. With the two entries from the start of the lesson, try these searches.

1. Type `entry`. Both titles appear.
2. Replace your query with `other`. Only **My other entry** remains. Follow the link, then return home.
3. Try `page`. You’ll read “No matching titles.” The entry **My page** is outside **My collection**.
4. Add `unlisted.webt` inside `My collection/02 My other entry`. After the page refreshes, search for `entry`. Only **My entry** remains. Remove `unlisted.webt` to see both results again.

If you’ve renamed an entry with `name.webt`, search for its new title. If the field doesn’t appear, check the address of `webette.json`, the collection slug and whether the collection has at least one listed entry.

## Search tags too

Add the [tag](/features/tags-and-dates/) `example` to **My entry**. In `search.js`, replace the line `if (!key(entry.name).includes(query)) continue` with these two lines.

```js
const words = [entry.name, ...entry.tags].join(" ")
if (!key(words).includes(query)) continue
```

Type `example`. You can now find **My entry** even though that word is missing from the title. The tags were already in `webette.json`.

To search the text of a page, see [how a theme chooses passages to share](/reference/model-and-history/#choose-text-passages).
