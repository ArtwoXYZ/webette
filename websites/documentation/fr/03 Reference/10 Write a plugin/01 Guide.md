# Plugins et hooks

Un [plugin](/fr/reference/glossary/#plugin) peut intervenir à plusieurs moments du build. Chaque fonction que le moteur appelle à un moment donné est un [hook](/fr/reference/glossary/#hook). Le tableau [Ordre des hooks](#ordre-des-hooks) permet d’aller directement à sa signature.

Pour créer un premier plugin, suivez [la leçon sur le temps de lecture](/fr/developers/plugin/). Pour un plugin existant, consultez [l’installation dans un site](/fr/features/plugins/).

## Charger un plugin

Dans `webette.config.ts`, à côté de `site`, choisissez **une** des deux formes.

- `plugins: ["_plugins/credits/credits.js"]` charge les modules dans l’ordre du tableau. Utilisez cette forme pour expliciter une dépendance.
- `plugins: { dir: "_plugins" }` inspecte les sous-dossiers par ordre alphabétique. Dans chacun, le chargeur cherche un fichier `.js` ou `.mjs` du même nom que le dossier, puis `index`, puis le premier module par nom.

Placez un [README.md avec ses quatre champs](/fr/developers/plugin/#decrire-le-plugin) à côté du module. Sans README ou avec des champs manquants, webette signale un avertissement et ignore le plugin.

Le module peut déjà avoir été importé lors du contrôle des champs. Vérifiez le code avant de l’activer.

Exportez un objet JavaScript par défaut. Donnez-lui un `pluginId` unique.

À défaut, le moteur utilise le nom du fichier sans extension pour une liste explicite ou celui du dossier pour la découverte automatique. Deux identifiants identiques arrêtent le build.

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
| Après un build local réussi | [onBuilt](#onbuilt) |

`onScan`, `onResolved`, `transformBlock` et `transformEntry` acceptent deux styles. Modifiez le premier argument sur place sans rien retourner ou renvoyez l’objet **complet** qui le remplace.

Une erreur remonte avec le nom du plugin et du hook. Avant l’installation du résultat, un échec laisse la génération précédente en place.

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

`extendTemplates(hb, ctx)` reçoit l’instance [Handlebars](/fr/reference/glossary/#handlebars) du build. Utilisez `hb.registerHelper(nom, fonction)` ou `hb.registerPartial(nom, source)`.

L’instance est recréée au build suivant. `await ctx.readState()` lit le dernier état local du plugin.

## onGeneratePages

`onGeneratePages(site, ctx)` s’exécute après les pages ordinaires et les pages de tags, avant le sitemap. Les routes sont déjà attribuées.

- `await ctx.renderPage({ route, layoutName, context })` place `index.html` à l’adresse choisie. `layoutName` est le nom du [partial](/fr/reference/glossary/#partial), par exemple `entry` pour `layout/entry.hbs`. Les champs facultatifs de `context` complètent le [contexte de base](/fr/reference/template-context/#contexte-commun). `layoutName` reste prioritaire.
- `await ctx.writeOutput("credits.txt", texte)` écrit une chaîne ou des octets sous un chemin relatif. Les deux fonctions refusent une destination déjà occupée et déclarent leur résultat pour le nettoyage.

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

Après un build, `_public/credits/index.html` contient le titre **Crédits** et `_public/credits.txt` contient le titre du site (`site.title` dans votre configuration).

Ajoutez un lien vers `/credits/` dans votre wrapper. `renderPage` écrit du HTML sans créer d’entrée dans le modèle. La page n’apparaît donc ni dans le menu automatique ni dans `sitemap.xml`. Elle n’a pas non plus de `lastmod` dans `ctx.sitemap`.

Pour produire un fichier que le navigateur pourra lire, [créez la liste des entrées en JSON](/fr/cookbook/search-articles/#ecrire-la-liste-au-build).

## onBuilt

`onBuilt(site, ctx)` s’exécute après l’installation sur disque d’un build local complet. **Test**, les exports de données, les copies de **Publier** et les rendus en échec ne l’appellent pas.

Si ce hook échoue, le build signale l’erreur et les fichiers déjà installés restent en place.

Son contexte se limite à `rootDir`, `logger`, `pluginId`, `thisPluginConfig`, `sitemap`, `readState` et `saveState`. Chaque élément de `sitemap` donne `loc`, `source` et éventuellement `lastmod`.

`await ctx.readState()` renvoie les données JSON ou `undefined` au premier appel. `await ctx.saveState(valeur)` remplace l’état dans `.webette/plugins/credits.json` pour le plugin de l’exemple. Gardez les secrets ailleurs.

## Contexte des autres hooks

| Champ de `ctx` | Utilisation |
| --- | --- |
| `rootDir`, `exportDir` | Dossier absolu du site et emplacement temporaire du modèle en cours |
| `env`, `logger` | Réglages de l’outil et [journal](/fr/reference/logging/#depuis-un-plugin) |
| `webetteConfig`, `siteConfig` | Configuration complète et section `site` |
| `pluginId`, `pluginConfig`, `thisPluginConfig` | Identifiant, réglages de tous les plugins et de celui-ci |
| `preview`, `modelOnly`, `readContent` | Aperçu actif, export seul, lecture des fichiers autorisée |
| `tags` | `collect`, `filter`, `collectAllTags` et `normalizeTags`. Filtrez les entrées et collections marquées `unlisted.webt` avant de les publier. |
| `loadSharp()` | Renvoie une promesse pour la bibliothèque d’images ou `null` si elle manque |
| `addExpectedOutput(chemin)`, `addExpectedDir(dossier)` | Déclarent un fichier ou un dossier à conserver au nettoyage avec `replace-files` |

Utilisez [writeOutput](#ongeneratepages) pour viser le bon dossier temporaire. Ne codez pas en dur un chemin vers `_public`. Écrire des pages est interdit quand `modelOnly` vaut `true`.

### Filtrer des entrées avec ctx.tags

Dans `onGeneratePages(site, ctx)`, prenons une entrée qui porte les tags `semis` et `cuisine` et une autre qui porte seulement `cuisine`. On veut retenir la première pour une liste publique.

```js
const collections = (site.collections ?? []).filter(c => !c.isUnlisted)
const entries = ctx.tags.collect(collections, site.rootEntries)
  .filter(e => !e.isUnlisted && !e.isDraft)
const tags = ctx.tags.normalizeTags("semis, cuisine, semis")
const matches = ctx.tags.filter(entries, { tags, mode: "and" })
const labels = ctx.tags.collectAllTags(matches)
```

- `collect(collections, rootEntries)` rassemble les entrées sans vérifier leur visibilité. Un `unlisted.webt` dans une collection marque aussi ses sous-collections et leurs entrées avec `isUnlisted`. Le premier filtre retire ces branches. Le second retire les entrées non listées individuellement, y compris à la racine, et les brouillons encore visibles dans l’aperçu.
- `normalizeTags` accepte une chaîne avec des virgules ou un tableau. Ici il renvoie `["semis", "cuisine"]` après suppression des espaces autour des mots et du doublon.
- `filter` renvoie les entrées qui portent tous les tags en mode `"and"`. Le mode par défaut, `"or"`, garderait les deux entrées. Une liste de tags vide laisse passer toutes les entrées.
- `collectAllTags` donne les tags distincts des entrées retenues, triés. Ici `labels` vaut `["cuisine", "semis"]`.

## Distribuer un plugin

Regroupez le module, son README et sa licence dans un dossier portant l’identifiant du plugin. Compressez **le dossier** pour que le destinataire puisse l’extraire dans `_plugins`.

Pour distribuer le site qui en dépend, [créez une cartouche de format 2](/fr/developers/cartridge/#decrire-la-cartouche).

Les [types du moteur](https://tangled.org/artwo.xyz/webette/blob/main/packages/engine/src/plugins/types.ts) donnent les signatures TypeScript complètes.
