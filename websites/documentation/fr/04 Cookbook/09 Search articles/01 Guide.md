# Recherche dans le site

`GET /webette.json` · [Activer le partage des données du site](/fr/reference/site-settings/#recherche-et-filtres) ou définir `site.publicModel` à `true`.

## Données de recherche

Le [modèle public](/fr/reference/model-and-history/#le-modele-public) exclut les brouillons, les entrées et les collections non listées.

| Champ | Contenu |
| --- | --- |
| `rootEntries[]` | Entrées hors collection |
| `collections[].entries[]` | Entrées d’une collection |
| `name`, `description`, `tags[]` | Titre affiché, résumé éventuel et tags |
| `route` | Adresse de la page |
| `blocks[]` | Médias avec `name` et `route`. Les dossiers ont des `subBlocks`. |
| `passages[]` | Intertitres et [texte sélectionné par le thème](/fr/reference/model-and-history/#choisir-les-passages-de-texte) |

## Champ de recherche

Layout des index · Le champ apparaît sur l’accueil dès que les entrées sont disponibles.

```hbs
{{#if (eq entry.route "/")}}
  {{#if site.publicModel}}
    <search hidden data-entries>
      <label>Chercher une entrée <input type="search"></label>
      <p role="status"></p>
      <ul></ul>
    </search>
    <script src="{{asset 'search.js'}}" defer></script>
  {{/if}}
{{/if}}
```

## Filtrer les entrées

`search.js` · [Assets du thème](/fr/themes/theme-assets/)

`searchText` regroupe les champs à chercher. `key` ignore les accents et les majuscules. Le navigateur charge le modèle une fois par page.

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
    status.textContent = count ? "Résultats · " + count : "Aucun résultat."
  }

  field.addEventListener("input", update)
  update()
  area.hidden = false
}

const area = document.querySelector("[data-entries]")
if (area) startSearch(area).catch(() => { area.hidden = true })
```

### Limiter la recherche au titre et aux tags

Variante de `searchText` pour une liste courte de champs.

```js
function searchText(entry) {
  return key([entry.name, ...entry.tags].join(" "))
}
```
