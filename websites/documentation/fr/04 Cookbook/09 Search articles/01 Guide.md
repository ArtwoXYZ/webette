# Ajouter une recherche par titre

Une recherche par titre peut fonctionner sur un site statique. Pendant le build, un plugin écrit un fichier qui associe chaque titre à une adresse. Dans le navigateur, un script du thème lit ce fichier et filtre les titres à mesure que le lecteur écrit.

Le champ de recherche apparaîtra sur l’accueil. Les résultats proviennent d’une seule collection. Ici, la collection `Ma collection` contient deux entrées, `01 Mon entrée` et `02 Mon autre entrée`. Chacune a au moins un bloc de texte.

Les deux entrées de l’exemple sont publiques et leurs titres reprennent le nom des dossiers. Sur votre site, remplacez `ma-collection` par le [slug](/fr/reference/glossary/#slug) de votre collection. Gardez vos titres et vos brouillons tels quels.

## Choisir les données publiques

Le [plugin](/fr/reference/glossary/#plugin) va créer `entries.json` avec deux champs par entrée. Voici ce que vous y trouverez après le build.

```json
[
  { "title": "Mon entrée", "route": "/ma-collection/mon-entree/" },
  { "title": "Mon autre entrée", "route": "/ma-collection/mon-autre-entree/" }
]
```

Le navigateur a besoin du titre pour trouver une correspondance et de l’adresse pour créer un lien. Le [modèle de données complet](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index) contient aussi les chemins sur votre ordinateur et les sources. Gardez-le en local.

## Écrire la liste au build

Créez un dossier `_plugins/entry-search` et les deux fichiers suivants. Le hook [onGeneratePages](/fr/reference/write-a-plugin/#ongeneratepages) reçoit tout le site une fois que webette a attribué les adresses. Un appel suffit pour produire la liste.

**`_plugins/entry-search/README.md`**

```md
**Name**: Recherche par titre
**Version**: 1.0.0
**Author**: webette
**License**: Apache-2.0

Publie les titres et les adresses de Ma collection.
```

**`_plugins/entry-search/entry-search.js`**

```js
export default {
  pluginId: "entry-search",
  async onGeneratePages(site, ctx) {
    const collection = site.collections?.find(c => c.slug === "ma-collection")
    const entries = collection && !collection.isUnlisted ? collection.entries : []
    const titles = entries
      .filter(e => e.route && !e.isIndex && !e.isDraft && !e.isUnlisted)
      .map(e => ({ title: e.displayName || e.name, route: e.route }))

    await ctx.writeOutput("entries.json", JSON.stringify(titles))
  },
}
```

Le filtre écarte les index, les brouillons et les [entrées masquées dans les listes](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse). Quand la collection est absente ou marquée `unlisted.webt`, le plugin écrit une liste vide. `displayName` reprend le titre de `name.webt` s’il existe.

Dans `webette.config.ts`, ajoutez cette ligne après `export default {`. Si le tableau `plugins` existe déjà, ajoutez-y le chemin.

```ts
"plugins": ["_plugins/entry-search/entry-search.js"],
```

Lancez **Test** et ouvrez `_public/entries.json` dans votre éditeur. Vérifiez les deux titres avant de passer au navigateur. Si le fichier manque, [vérifiez le chargement du plugin](/fr/features/troubleshooting/#le-plugin-ne-fait-rien).

## Ajouter le champ à l’accueil

Dans le layout de l’accueil, placez cet extrait là où la recherche doit apparaître. Avec [un seul layout pour les deux index](/fr/developers/templates/#partager-le-rendu-entre-les-layouts), placez-le dans la branche réservée à l’accueil. Dans cet exemple, il s’agit de `_templates/layout/index.hbs`, juste avant `{{#menu}}`.

```hbs
<search hidden data-entries>
  <label>Chercher une entrée <input type="search"></label>
  <p role="status"></p>
  <ul></ul>
</search>
<script src="{{asset 'search.js'}}" defer></script>
```

Le champ est masqué au départ. Le menu reste utilisable même si le navigateur n’arrive pas à charger la liste.

## Filtrer dans le navigateur

Ajoutez ce fichier au thème. Le script charge la liste une fois, à l’ouverture de la page.

À chaque frappe, `update` refait la liste des liens. `key` permet de retrouver « Été » avec « ete ». `textContent` affiche les titres comme du texte, même quand ils contiennent des signes comme `<`.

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
  if (!entries.length) return message(area, "Aucune entrée à rechercher.")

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
    status.textContent = count ? "Résultats — " + count : "Aucun titre trouvé."
  }

  field.addEventListener("input", update)
  update()
  area.hidden = false
}

const area = document.querySelector("[data-entries]")
if (area) {
  startSearch(area).catch(() => message(area, "Recherche indisponible. Utilisez le menu du site."))
}
```

## Vérifier les résultats

Commencez par ouvrir `_public/entries.json`. Les résultats attendus dépendent des titres de **cette liste**. Si vous avez renommé la première entrée « Mes premiers semis » avec `name.webt`, cherchez `semis` pour la retrouver. Si la seconde est en brouillon, elle doit rester absente, même pendant **Test**.

Avec les deux titres du début de cette fiche, faites ces essais.

1. Dans **Site web**, revenez à l’accueil. Écrivez `entree`. Deux liens apparaissent.
2. Remplacez le mot par `autre`. Il reste un seul lien, **Mon autre entrée**. Ouvrez-le, puis revenez à l’accueil.
3. Essayez `hiver`. Vous devez lire « Aucun titre trouvé. ». Effacez le champ pour faire disparaître le message.
4. Ajoutez `unlisted.webt` dans `Ma collection/02 Mon autre entrée`. Attendez la fin du build. Le fichier `_public/entries.json` ne contient plus que **Mon entrée**. Retirez le fichier pour revenir au point de départ.

### Si la recherche ne donne rien

| Ce que vous voyez | Où regarder |
| --- | --- |
| Le champ et « Aucun titre trouvé. » | La liste est chargée. Cherchez une partie du **titre**. Le texte des blocs n’entre pas dans la recherche. |
| « Aucune entrée à rechercher. » | `entries.json` contient `[]`. Vérifiez le slug de la collection et la visibilité de ses entrées. |
| « Recherche indisponible. » | Ouvrez `/entries.json` à l’adresse du site. Vérifiez que le fichier est accessible et contient une liste JSON. |
| Le menu seul | Vérifiez que le layout charge `search.js` et que le navigateur exécute le script. |

**Pour publier**, [préparez une copie](/fr/cookbook/publish-a-folder/#preparer-une-copie) et vérifiez que `entries.json` se trouve à côté de `index.html`. **Pour partager le projet**, [déclarez le plugin dans la cartouche](/fr/developers/cartridge/#decrire-la-cartouche). Gardez `search.js` dans les assets du thème.
