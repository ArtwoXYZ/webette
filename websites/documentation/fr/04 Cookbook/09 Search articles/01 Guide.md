# Ajouter une recherche par titre

Vous allez ajouter un champ de recherche à l’accueil de **Mon site**. En tapant `entree`, même sans accent, vos lecteurs retrouveront **Mon entrée** et **Mon autre entrée**. Un clic sur un titre ouvrira la page correspondante.

## Retrouver la collection dans webette.json

Reprenez la cartouche **Mon site** avec les [deux entrées de Ma collection](/fr/cookbook/write-a-first-post/#creer-une-deuxieme-entree). Si la deuxième est encore en brouillon, retirez `draft.webt` pour cet exercice. Pensez à le remettre avant de publier si vous n’avez pas fini d’écrire cette entrée.

Dans **Réglages → Réglages du site → Informations du site**, cochez [**Partager les données du site pour la recherche et les filtres**](/fr/reference/site-settings/#recherche-et-filtres), puis cliquez sur **Enregistrer**.

Lancez **Test**, puis cliquez sur **Site web**. À la fin de l’adresse de la page d’accueil, après le `/`, ajoutez `webette.json`. Ouvrez cette adresse dans votre navigateur.

Vous avez sous les yeux le [modèle public](/fr/reference/model-and-history/#le-modele-public) de votre site. Dans `collections`, cherchez `ma-collection`. C’est le [slug](/fr/reference/glossary/#slug) de **Ma collection**. Sa liste `entries` contient pour chaque entrée le titre à afficher (`name`) et l’adresse du lien (`route`).

webette a déjà réuni les données nécessaires. Il vous reste à écrire la partie du thème qui affiche les résultats.

## Ajouter le champ à l’accueil

Ouvrez `_templates/layout/index.hbs`. Dans le [thème du manuel](/fr/developers/templates/#partager-le-rendu-entre-les-layouts), placez cet extrait juste avant `{{#menu}}`. Le champ apparaîtra au-dessus du menu de l’accueil.

```hbs
{{#if site.publicModel}}
  <search hidden data-entries>
    <label>Chercher une entrée <input type="search"></label>
    <p role="status"></p>
    <ul></ul>
  </search>
  <script src="{{asset 'search.js'}}" defer></script>
{{/if}}
```

La condition `{{#if site.publicModel}}` reprend votre choix dans la console. L’attribut `hidden` garde le champ masqué jusqu’à ce que le script ait trouvé la collection. Si le fichier est indisponible, le menu reste utilisable.

## Filtrer les titres dans le navigateur

Créez le fichier suivant dans le dossier `assets` du thème. Pour chercher dans une autre collection, remplacez `ma-collection` par son slug.

**`_templates/assets/search.js`**

```js
const key = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

async function startSearch(area) {
  const response = await fetch("/webette.json", { cache: "no-cache" })
  if (!response.ok) return

  const model = await response.json()
  const collection = model.collections.find(c => c.slug === "ma-collection")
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
    status.textContent = count ? "Résultats — " + count : "Aucun titre trouvé."
  }

  field.addEventListener("input", update)
  update()
  area.hidden = false
}

const area = document.querySelector("[data-entries]")
if (area) startSearch(area).catch(() => { area.hidden = true })
```

Le navigateur charge `webette.json` une fois à l’ouverture de la page. À chaque lettre tapée, `update` refait la liste des liens. La fonction `key` enlève les accents et passe le texte en minuscules pour comparer `entree` et `Mon entrée`.

## Vérifier les résultats

Revenez à la page d’accueil de l’aperçu. Avec les deux entrées du début de la leçon, faites ces essais.

1. Tapez `entree`. Vous voyez les deux titres.
2. Remplacez votre recherche par `autre`. Il reste **Mon autre entrée**. Cliquez sur ce lien, puis revenez à l’accueil.
3. Essayez `contact`. Vous lisez « Aucun titre trouvé. » L’entrée **Contact** se trouve en dehors de **Ma collection**.
4. Ajoutez `unlisted.webt` dans `Ma collection/02 Mon autre entrée`. Après l’actualisation, cherchez `entree`. Il reste **Mon entrée**. Retirez `unlisted.webt` pour retrouver les deux résultats.

Si vous avez renommé une entrée avec `name.webt`, cherchez son nouveau titre. Si le champ n’apparaît pas, vérifiez l’adresse de `webette.json`, le slug de votre collection et la présence d’au moins une entrée répertoriée.

## Chercher aussi dans les tags

Ajoutez le [tag](/fr/features/tags-and-dates/) `exemple` à **Mon entrée**. Dans `search.js`, remplacez la ligne `if (!key(entry.name).includes(query)) continue` par ces deux lignes.

```js
const words = [entry.name, ...entry.tags].join(" ")
if (!key(words).includes(query)) continue
```

Tapez `exemple`. Vous retrouvez **Mon entrée**, même si ce mot ne figure pas dans le titre. Les tags étaient déjà dans `webette.json`.

Pour chercher dans le texte des pages, voyez [comment le thème choisit les passages à partager](/fr/reference/model-and-history/#choisir-les-passages-de-texte).
