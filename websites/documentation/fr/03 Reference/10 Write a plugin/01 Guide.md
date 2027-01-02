# Plugins et hooks

Un [plugin](/fr/reference/glossary/#plugin) peut modifier un bloc, ajouter une information à une entrée ou créer une page. Pour chaque tâche, vous écrivez une fonction que webette appelle à un moment précis de la génération du site. Cette fonction s’appelle un [hook](/fr/reference/glossary/#hook). Le tableau [Ordre des hooks](#ordre-des-hooks) permet de retrouver sa signature.

Pour créer un premier plugin, suivez [la leçon sur le temps de lecture](/fr/developers/plugin/). Pour un plugin existant, consultez [l’installation dans un site](/fr/features/plugins/).

## Charger un plugin

Dans `webette.config.ts`, ajoutez le champ `plugins` au même niveau que `site`. Vous avez deux façons d’indiquer les plugins à charger.

- `plugins: ["_plugins/credits/credits.js"]` charge les modules dans l’ordre du tableau. Si un plugin lit les données d’un autre, placez-le après celui-ci.
- `plugins: { dir: "_plugins" }` inspecte les sous-dossiers par ordre alphabétique. Dans chacun, le chargeur cherche un fichier `.js` ou `.mjs` du même nom que le dossier, puis `index`, puis le premier module par nom.

Avant d’activer un plugin, vérifiez son code. webette peut avoir déjà chargé le module au moment où il vérifie le README.

Placez le [README.md avec ses quatre champs](/fr/developers/plugin/#decrire-le-plugin) à côté du module. Si ce fichier ou l’un des champs manque, webette affiche un avertissement et ignore le plugin.

Exportez un objet JavaScript par défaut. Donnez-lui un `pluginId` unique.

À défaut, le moteur utilise le nom du fichier sans extension pour une liste explicite ou celui du dossier pour la découverte automatique. Si deux plugins ont le même identifiant, webette arrête la génération.

## Ordre des hooks

Chaque [hook](/fr/reference/glossary/#hook) est facultatif et peut être asynchrone. Pour un même objet, webette attend chaque plugin avant de passer au suivant. Des blocs voisins peuvent être traités en parallèle.

| Quand intervenir | Hook |
| --- | --- |
| Avant la lecture des dossiers | [onInit](#oninit) |
| Sur l’arborescence et les premières adresses | [onScan](#onscan) |
| Après lecture des contenus | [onResolved](#onresolved) |
| Sur un bloc | [transformBlock](#transformblock) |
| Sur une entrée ou un index et ses blocs | [transformEntry](#transformentry) |
| Avant la compilation des templates | [extendTemplates](#extendtemplates) |
| Pour écrire des fichiers publics | [onGeneratePages](#ongeneratepages) |
| Après une génération réussie | [onBuilt](#onbuilt) |

`onScan`, `onResolved`, `transformBlock` et `transformEntry` acceptent deux styles. Modifiez le premier argument sur place sans rien retourner ou renvoyez l’objet **complet** qui le remplace.

En cas d’erreur, le message indique le nom du plugin et celui du hook. Si la génération échoue avant le remplacement des fichiers, vous conservez la version précédente du site.

## onInit

`onInit(ctx)` s’exécute après le chargement de la configuration. Appelez `ctx.addReservedRoute("credits")` pour réserver le premier segment de `/credits/`.

En cas de conflit, webette adapte l’adresse du contenu et écrit un avertissement. La réservation reste possible dans `onScan` et `onResolved`.

## onScan

`onScan(site, ctx)` reçoit les dossiers après le filtrage des brouillons, avant l’extraction des index et la lecture des fichiers.

Utilisez les chemins et les noms bruts. Les adresses peuvent encore changer en cas de conflit.

## onResolved

`onResolved(site, ctx)` reçoit le site après la résolution des blocs et des médias. Les liens Markdown, l’historique et le tri final viennent plus tard. Testez `ctx.readContent` avant d’accéder au contenu d’un bloc.

## transformBlock

`transformBlock(block, ctx)` reçoit d’abord le bloc parent, puis webette descend dans ses `subBlocks`.

`ctx.entry` désigne l’entrée ou l’index qui contient ce bloc. `ctx.collection` désigne la collection correspondante.

Pour changer le Markdown avant son rendu final, travaillez sur `block.content.ast`, l’[arbre du bloc](/fr/reference/model-and-history/#blocs). [Exemple avec un intertitre](/fr/reference/site-configuration/#transformer-les-titres-dans-une-cartouche).

## transformEntry

`transformEntry(entry, ctx)` reçoit l’entrée une fois ses blocs transformés. Pour une entrée hors collection, `ctx.collection.id` vaut `"__root__"`.

À ce stade, le moteur doit encore résoudre les liens du Markdown, calculer les dates automatiques et trier les entrées. Pour accéder à ces résultats, lisez le modèle dans [`onGeneratePages`](#ongeneratepages).

Les dossiers `index` passent aussi par ce hook. `entry.isIndex` permet de les reconnaître. [Ajouter un champ à l’entrée](/fr/developers/plugin/#calculer-la-duree).

Après ces hooks, webette finalise le Markdown, calcule l’historique, trie et exporte les données. Un [export du modèle seul](/fr/reference/command-line/#exporter-les-donnees) s’arrête ici.

## extendTemplates

`extendTemplates(hb, ctx)` reçoit l’instance [Handlebars](/fr/reference/glossary/#handlebars) qui servira à créer les pages. Utilisez `hb.registerHelper(nom, fonction)` ou `hb.registerPartial(nom, source)`.

webette crée une nouvelle instance à chaque génération. `await ctx.readState()` lit le dernier état local du plugin.

## onGeneratePages

`onGeneratePages(site, ctx)` s’exécute après les pages ordinaires et les pages de tags, avant le sitemap. Les routes sont déjà attribuées.

Pour afficher les entrées que les visiteurs peuvent retrouver dans les listes, utilisez [`ctx.publicModel`](/fr/reference/model-and-history/#le-modele-public). webette prépare ce modèle une seule fois et le partage en lecture seule avec les plugins. `ctx.publicModel.collections` regroupe les collections et `ctx.publicModel.rootEntries` les entrées hors collection. Les brouillons et les entrées non listées en sont déjà exclus.

Le premier argument, `site`, donne accès au modèle complet. Utilisez-le si votre plugin doit lire le Markdown d’origine ou un champ ajouté par un autre plugin. Choisissez les données à publier avant d’écrire un fichier.

Pendant ce hook, `ctx.outputDir` contient les pages en cours de génération et `ctx.exportDir` leur modèle de données local. Ces dossiers sont temporaires.

- `await ctx.renderPage({ route, layoutName, context })` place `index.html` à l’adresse choisie. `layoutName` est le nom du [partial](/fr/reference/glossary/#partial), par exemple `entry` pour `layout/entry.hbs`. Les champs facultatifs de `context` complètent le [contexte de base](/fr/reference/template-context/#contexte-commun). `layoutName` reste prioritaire.
- `await ctx.writeOutput("credits.txt", texte)` écrit une chaîne ou des octets sous un chemin relatif. Les deux fonctions refusent une destination déjà occupée.

### Créer une page

Ce plugin ajoute une page `/credits/` et un fichier `credits.txt` à un site existant. Il réserve l’adresse dans `onInit`, fournit le [partial](/fr/reference/glossary/#partial) de la page dans `extendTemplates`, puis écrit les deux fichiers dans `onGeneratePages`.

Créez `_plugins/credits/README.md` avec les [quatre champs du plugin](/fr/developers/plugin/#decrire-le-plugin). Utilisez `Crédits` comme nom.

**`_plugins/credits/credits.js`**

```js
export default {
  pluginId: "credits",
  onInit(ctx) {
    ctx.addReservedRoute("credits")
  },
  extendTemplates(hb) {
    hb.registerPartial("credits", "<h1>{{heading}}</h1><p>{{site.title}}</p>")
  },
  async onGeneratePages(site, ctx) {
    const route = "/credits/"
    const name = ctx.thisPluginConfig?.title ?? "Credits"
    await ctx.renderPage({
      route,
      layoutName: "credits",
      context: { entry: { name, route }, heading: name },
    })
    await ctx.writeOutput("credits.txt", site.site.title)
  },
}
```

Ajoutez les deux propriétés suivantes à l’objet exporté par `webette.config.ts`. Le second champ fournit la valeur de `ctx.thisPluginConfig.title`.

```ts
"plugins": ["_plugins/credits/credits.js"],
"pluginConfig": { "credits": { "title": "Crédits" } },
```

Lancez **Test** et ouvrez `/credits/` dans l’aperçu. Vous devez lire **Crédits**, puis le titre du site. Cliquez sur **Stop**, puis sur **Générer**. Dans `_public/credits.txt`, vous retrouvez uniquement le titre du site (`site.title`).

Ajoutez un lien vers `/credits/` dans votre wrapper. `renderPage` écrit du HTML sans créer d’entrée dans le modèle. La page n’apparaît donc ni dans le menu automatique ni dans `sitemap.xml`. Elle n’a pas non plus de `lastmod` dans `ctx.sitemap`.

Si vous souhaitez simplement [ajouter une recherche par titre](/fr/cookbook/search-articles/), le thème peut lire `webette.json` directement. Pour créer un flux RSS, le plugin peut lire `ctx.publicModel` même quand le partage du fichier est désactivé.

## onBuilt

webette appelle `onBuilt(site, ctx)` une fois les fichiers de la génération en place. **Test**, les exports du modèle seul et **Publier** ne déclenchent pas ce hook.

Si ce hook échoue, webette signale l’erreur et conserve les fichiers qu’il vient de générer.

`ctx.publicModel` est le même objet que dans `onGeneratePages`. `ctx.outputDir` et `ctx.exportDir` désignent maintenant les dossiers définitifs, par défaut `_public` et `.webette/build/model`. Si le plugin ajoute des fichiers au site, faites-le dans `onGeneratePages` pour qu’ils soient inclus dans la génération.

Ce hook reçoit aussi `rootDir`, `logger`, `pluginId`, `thisPluginConfig`, `sitemap`, `readState` et `saveState` dans `ctx`. Chaque élément de `sitemap` donne `loc`, `source` et éventuellement `lastmod`.

`await ctx.readState()` renvoie les données JSON ou `undefined` au premier appel. `await ctx.saveState(valeur)` remplace l’état dans `.webette/plugins/credits.json` pour le plugin de l’exemple. Gardez les secrets ailleurs.

## Contexte des autres hooks

| Champ de `ctx` | Utilisation |
| --- | --- |
| `rootDir`, `outputDir`, `exportDir` | Dossier du site, dossier de travail des pages et dossier du modèle local |
| `env`, `logger` | Réglages de l’outil et [journal](/fr/reference/logging/#depuis-un-plugin) |
| `webetteConfig`, `siteConfig` | Configuration complète et section `site` |
| `pluginId`, `pluginConfig`, `thisPluginConfig` | Identifiant, réglages de tous les plugins et de celui-ci |
| `preview`, `modelOnly`, `readContent` | Aperçu actif, export seul, lecture des fichiers autorisée |
| `tags` | Fonctions de [sélection par tags](#filtrer-des-entrees-avec-ctx-tags) |
| `loadSharp()` | Renvoie une promesse pour la bibliothèque d’images ou `null` si elle manque |
| `addExpectedOutput(chemin)`, `addExpectedDir(dossier)` | Vérifient qu’un fichier ou un dossier écrit directement par le plugin existe dans le site généré |

Utilisez [writeOutput](#ongeneratepages) pour viser le bon dossier temporaire. Ne codez pas en dur un chemin vers `_public`. Écrire des pages est interdit quand `modelOnly` vaut `true`.

### Filtrer des entrées avec ctx.tags

Dans **Ma collection**, [ajoutez les tags](/fr/features/tags-and-dates/#associer-un-tag-a-une-entree) `texte` et `markdown` à **Mon entrée**, puis le seul tag `markdown` à **Mon autre entrée**. Si les deux entrées sont publiques, le filtre suivant retiendra uniquement **Mon entrée**.

Placez cet extrait dans `onGeneratePages(site, ctx)`.

```js
const { collections, rootEntries } = ctx.publicModel
const entries = ctx.tags.collect(collections, rootEntries)
const tags = ctx.tags.normalizeTags("texte, markdown, texte")
const matches = ctx.tags.filter(entries, { tags, mode: "and" })
const labels = ctx.tags.collectAllTags(matches)
```

- `collect(collections, rootEntries)` rassemble les entrées des collections et les entrées hors collection. Ici, on lui passe les deux listes du modèle public.
- `normalizeTags` accepte une chaîne avec des virgules ou un tableau. Ici, il renvoie `["texte", "markdown"]` après suppression des espaces autour des mots et du doublon.
- `filter` renvoie les entrées qui portent tous les tags en mode `"and"`. Le mode par défaut, `"or"`, garderait les deux entrées. Une liste de tags vide laisse passer toutes les entrées.
- `collectAllTags` donne les tags distincts des entrées retenues, triés. Ici `labels` vaut `["markdown", "texte"]`.

## Distribuer un plugin

Regroupez le module, son README et sa licence dans un dossier portant l’identifiant du plugin. Compressez **le dossier** pour que le destinataire puisse l’extraire dans `_plugins`.

Pour distribuer le site qui en dépend, [créez une cartouche de format 2](/fr/developers/cartridge/#decrire-la-cartouche).

Les [types du moteur](https://tangled.org/artwo.xyz/webette/blob/main/packages/engine/src/plugins/types.ts) donnent les signatures TypeScript complètes.
