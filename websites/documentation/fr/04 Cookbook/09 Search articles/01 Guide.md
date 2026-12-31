# Ajouter une recherche par titre

Sur l’accueil de **Mon site**, tapez « autre » pour retrouver **Mon autre article**. Le navigateur va filtrer les titres sans recharger la page. Pour le faire fonctionner sur un hébergement statique, on prépare la liste des titres à l’avance.

Partez du [site du manuel](/fr/concept/start/#ouvrir-la-cartouche-du-manuel) et [ajoutez le deuxième article](/fr/cookbook/write-a-first-post/#creer-un-deuxieme-article). Vérifiez que les deux titres apparaissent dans **Articles**. Arrêtez l’aperçu.

## Choisir les données publiques

Le plugin va créer `articles.json` avec deux champs par article. Voici ce que vous y trouverez après le build.

```json
[
  { "title": "Mon article", "route": "/articles/mon-article/" },
  { "title": "Mon autre article", "route": "/articles/mon-autre-article/" }
]
```

Le navigateur a besoin du titre pour trouver une correspondance et de l’adresse pour créer un lien. Le [modèle de données complet](/fr/reference/model-and-history/#retrouver-une-page) contient aussi les chemins sur votre ordinateur et les sources. Gardez-le en local.

## Écrire la liste au build

Créez un dossier `_plugins/articles` et les deux fichiers suivants. Le hook [onGeneratePages](/fr/reference/write-a-plugin/#ongeneratepages) reçoit tout le site une fois que webette a attribué les adresses. Un appel suffit pour produire la liste.

**`_plugins/articles/README.md`**

```md
**Name**: Recherche par titre
**Version**: 1.0.0
**Author**: webette
**License**: Apache-2.0

Publie les titres et les adresses de la rubrique Articles.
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

Le filtre écarte les index, les brouillons et les [pages hors menu](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse). Quand la rubrique est absente ou hors menu, le plugin écrit une liste vide. `displayName` reprend le titre de `name.webt` s’il existe.

Dans `webette.config.ts`, ajoutez cette ligne après `export default {`. Si le tableau `plugins` existe déjà, ajoutez-y le chemin.

```ts
plugins: ["_plugins/articles/articles.js"],
```

Lancez **Test** et ouvrez `_public/articles.json` dans votre éditeur. Vérifiez les deux titres avant de passer au navigateur. Si le fichier manque, [vérifiez le chargement du plugin](/fr/features/troubleshooting/#le-plugin-ne-fait-rien).

## Ajouter le champ à l’accueil

Dans `_templates/layout/index.hbs`, placez cet extrait juste **avant** `{{#menu}}`. Vous êtes dans la partie du [layout réservée à l’accueil](/fr/developers/templates/#partager-le-rendu-entre-les-layouts).

```hbs
<search hidden data-articles>
  <label>Chercher un article <input type="search"></label>
  <p role="status"></p>
  <ul></ul>
</search>
<script src="{{asset 'search.js'}}" defer></script>
```

Le champ est masqué au départ. Le menu reste utilisable même si le navigateur n’arrive pas à charger la liste.

## Filtrer dans le navigateur

Ajoutez ce fichier au thème. Le script charge la liste une fois, à l’ouverture de la page. À chaque frappe, `update` refait la liste des liens. `key` permet de retrouver « Été » avec « ete ». `textContent` affiche les titres comme du texte, même quand ils contiennent des signes comme `<`.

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
    status.textContent = count ? "Résultats — " + count : "Aucun titre trouvé."
  }

  field.addEventListener("input", update)
  update()
  area.hidden = false
}

const area = document.querySelector("[data-articles]")
if (area) startSearch(area).catch(() => { area.hidden = true })
```

## Vérifier les résultats

1. Dans **Site web**, revenez à l’accueil. Écrivez `article`. Deux liens apparaissent.
2. Remplacez le mot par `autre`. Seul **Mon autre article** reste. Ouvrez-le, puis revenez à l’accueil.
3. Essayez `hiver`. Vous devez lire « Aucun titre trouvé. ». Effacez le champ pour faire disparaître le message.
4. Ajoutez `unlisted.webt` dans `Articles/02 Mon autre article`. Attendez la fin du build. Dans `_public/articles.json`, seul **Mon article** reste. Retirez le fichier pour revenir au point de départ.

**Pour publier**, [préparez une copie](/fr/cookbook/publish-a-folder/#preparer-une-copie) et vérifiez que `articles.json` se trouve à côté de `index.html`. **Pour partager le projet**, [déclarez le plugin dans la cartouche](/fr/developers/cartridge/#decrire-la-cartouche). Gardez `search.js` dans les assets du thème.
