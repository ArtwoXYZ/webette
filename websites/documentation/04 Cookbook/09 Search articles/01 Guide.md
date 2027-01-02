# Site search

`GET /webette.json` · [Enable site data sharing](/reference/site-settings/#search-and-filters) or set `site.publicModel` to `true`.

## Search data

The [public model](/reference/model-and-history/#the-public-model) excludes drafts, unlisted entries and unlisted collections.

| Field | Contents |
| --- | --- |
| `rootEntries[]` | Entries outside collections |
| `collections[].entries[]` | Entries in a collection |
| `name`, `description`, `tags[]` | Display title, optional description and tags |
| `route` | Page URL |
| `blocks[]` | Media with `name` and `route`. Folders have `subBlocks`. |
| `passages[]` | Headings and [text selected by the theme](/reference/model-and-history/#choose-text-passages) |

## Search field

Index layout · The field appears on the home page once the entries are available.

```hbs
{{#if (eq entry.route "/")}}
  {{#if site.publicModel}}
    <search hidden data-entries>
      <label>Find an entry <input type="search"></label>
      <p role="status"></p>
      <ul></ul>
    </search>
    <script src="{{asset 'search.js'}}" defer></script>
  {{/if}}
{{/if}}
```

## Filter entries

`search.js` · [Theme assets](/themes/theme-assets/)

`searchText` combines the fields to search. `key` ignores accents and case. The browser loads the model once per page.

```js
const key = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

function mediaNames(blocks) {
  return blocks.flatMap(block =>
    block.type === "folder" ? mediaNames(block.subBlocks) : [block.name]
  )
}

function searchText(entry) {
  return key([
    entry.name, entry.description, ...entry.tags,
    ...mediaNames(entry.blocks),
    ...(entry.passages ?? []).flatMap(p => [p.heading, p.text])
  ].join(" "))
}

async function startSearch(area) {
  const response = await fetch("/webette.json", { cache: "no-cache" })
  if (!response.ok) return

  const model = await response.json()
  const entries = [
    ...model.rootEntries,
    ...model.collections.flatMap(collection => collection.entries)
  ]
  if (!entries.length) return

  const rows = entries.map(entry => ({ entry, text: searchText(entry) }))
  const field = area.querySelector("input")
  const status = area.querySelector("p")
  const list = area.querySelector("ul")

  function update() {
    const query = key(field.value.trim())
    list.replaceChildren()
    status.textContent = ""
    if (!query) return

    for (const { entry, text } of rows) {
      if (!text.includes(query)) continue
      const link = document.createElement("a")
      link.href = entry.route
      link.textContent = entry.name
      const item = document.createElement("li")
      item.append(link)
      list.append(item)
    }
    const count = list.children.length
    status.textContent = count ? "Results · " + count : "No results."
  }

  field.addEventListener("input", update)
  update()
  area.hidden = false
}

const area = document.querySelector("[data-entries]")
if (area) startSearch(area).catch(() => { area.hidden = true })
```

### Search only titles and tags

Alternative `searchText` with fewer fields.

```js
function searchText(entry) {
  return key([entry.name, ...entry.tags].join(" "))
}
```
