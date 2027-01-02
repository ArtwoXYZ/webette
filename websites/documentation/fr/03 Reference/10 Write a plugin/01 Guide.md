# API des plugins

## Ordre des hooks

| Signature | Quand webette l’appelle |
| --- | --- |
| [`onInit(ctx)`](#oninit) | Après la configuration |
| [`onScan(site, ctx)`](#onscan) | Après le parcours des dossiers |
| [`onResolved(site, ctx)`](#onresolved) | Après la lecture des blocs et médias |
| [`transformBlock(block, ctx)`](#transformblock) | Pour chaque bloc, parent avant enfants |
| [`transformEntry(entry, ctx)`](#transformentry) | Pour chaque entrée et index, après les blocs |
| [`extendTemplates(hb, ctx)`](#extendtemplates) | Avant la compilation des templates |
| [`onGeneratePages(site, ctx)`](#ongeneratepages) | Après les pages et les tags, avant le sitemap |
| [`onBuilt(site, ctx)`](#onbuilt) | Une fois les fichiers de la génération en place |

Chaque [hook](/fr/reference/glossary/#hook) est facultatif et peut être asynchrone. Les plugins s’exécutent dans l’ordre pour un même objet. Plusieurs blocs peuvent être traités en parallèle.

`onScan`, `onResolved`, `transformBlock` et `transformEntry` peuvent modifier le premier argument sur place ou renvoyer l’objet complet qui le remplace.

## Charger un plugin

Le module exporte par défaut un objet qui contient `pluginId` et les hooks. Dans [`webette.config.ts`](/fr/reference/site-configuration/#plugins), `plugins` détermine l’ordre de chargement.

| `plugins` | Ordre | `pluginId` par défaut |
| --- | --- | --- |
| `["_plugins/credits/credits.js"]` | Ordre de la liste | Nom du fichier sans extension |
| `{ "dir": "_plugins" }` | Sous-dossiers par ordre alphabétique | Nom du dossier |

Dans chaque sous-dossier, webette cherche un module `.js` ou `.mjs` du même nom, puis `index`, puis le premier module par nom. Deux identifiants identiques interrompent la génération.

À côté du module, commencez `README.md` par les [quatre lignes de l’en-tête](#creer-une-page). Gardez les libellés en gras (`**Name**:`) et sans ligne vide entre eux.

Si un champ manque, webette affiche un avertissement et ignore le plugin. Le module peut déjà avoir été chargé. Vérifiez son code avant l’installation.

## onInit

`ctx.addReservedRoute("credits")` réserve le premier segment de `/credits/`. En cas de conflit, webette ajuste l’adresse du contenu et ajoute un avertissement au journal. Réservation possible aussi dans `onScan` et `onResolved`.

## onScan

`site` contient les dossiers après filtrage des brouillons, avant extraction des index et lecture des fichiers. Les noms bruts et les chemins sont disponibles. Les adresses peuvent encore changer.

## onResolved

Les blocs et les médias sont résolus. Vérifiez `ctx.readContent` avant de lire `block.content`. Les liens Markdown, les dates automatiques et le tri restent à calculer.

## transformBlock

| Champ | Valeur |
| --- | --- |
| `ctx.entry`, `ctx.collection` | Entrée ou index et collection du bloc |
| `block.content.ast` | [Arbre Markdown à modifier avant le rendu](/fr/reference/model-and-history/#blocs) |
| `block.subBlocks` | Blocs enfants, traités après celui-ci |

## transformEntry

`entry.isIndex` identifie les index. Hors collection, `ctx.collection.id` vaut `"__root__"`.

Après ce hook, webette finalise le Markdown, calcule l’historique, trie et exporte les données. Un [export du modèle seul](/fr/reference/command-line/#exporter-les-donnees) s’arrête ici.

## extendTemplates

| Appel | Effet |
| --- | --- |
| `hb.registerHelper(name, fn)` | Ajoute une fonction Handlebars |
| `hb.registerPartial(name, source)` | Enregistre un partial |
| `await ctx.readState()` | Lit le dernier état local du plugin |

Chaque génération utilise une nouvelle instance Handlebars.

## onGeneratePages

| Accès | Données |
| --- | --- |
| `ctx.publicModel` | [Modèle public](/fr/reference/model-and-history/#le-modele-public) partagé en lecture seule, sans brouillons ni contenu non listé, même si `webette.json` est désactivé |
| `site` | Modèle complet, dont les sources Markdown et les champs ajoutés par les plugins |
| `ctx.outputDir`, `ctx.exportDir` | Dossiers temporaires des pages et du modèle local |

- `await ctx.renderPage({ route, layoutName, context })` crée `index.html` à l’adresse choisie. `layoutName` désigne le partial. `context` complète les données du template sans remplacer `layoutName`.
- `await ctx.writeOutput(path, content)` écrit une chaîne ou un `Uint8Array` sous un chemin relatif. Les deux fonctions refusent une destination déjà occupée.

### Créer une page

**`_plugins/credits/README.md`**

```md
**Name**: Crédits
**Version**: 1.0.0
**Author**: webette
**License**: Apache-2.0
```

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

**`webette.config.ts`** · [Propriétés du plugin](/fr/plugins/plugin-settings/)

```ts
"plugins": ["_plugins/credits/credits.js"],
"pluginConfig": { "credits": { "title": "Crédits" } },
```

Résultat dans le site généré — `credits/index.html` et `credits.txt`. `renderPage` crée un fichier sans ajouter d’entrée au modèle, au menu automatique ni au sitemap.

## onBuilt

Uniquement après une génération réussie. **Test**, **Publier** et l’export du modèle seul ne déclenchent pas ce hook. Une erreur est signalée sans retirer les fichiers générés.

| Champ | Valeur |
| --- | --- |
| `ctx.rootDir`, `ctx.logger`, `ctx.pluginId`, `ctx.thisPluginConfig` | Dossier du site, journal, identifiant et options du plugin |
| `ctx.outputDir`, `ctx.exportDir` | Dossiers définitifs des pages et du modèle local |
| `ctx.publicModel` | Même objet que dans `onGeneratePages` |
| `ctx.sitemap` | Liste de `{ loc, source, lastmod? }` |
| `await ctx.readState()` | État JSON ou `undefined` au premier appel |
| `await ctx.saveState(value)` | Remplace le contenu de `.webette/plugins/<pluginId>.json` |

## Contexte des autres hooks

| Champ | Utilisation |
| --- | --- |
| `ctx.rootDir`, `ctx.outputDir`, `ctx.exportDir` | Dossier du site, dossier de travail des pages et dossier du modèle local |
| `ctx.env`, `ctx.logger` | Réglages de l’outil et [journal](/fr/reference/logging/#depuis-un-plugin) |
| `ctx.webetteConfig`, `ctx.siteConfig` | Configuration complète et section `site` |
| `ctx.pluginId` | Identifiant du plugin en cours |
| `ctx.pluginConfig` | Options de tous les plugins, par identifiant |
| `ctx.thisPluginConfig` | [Options du plugin en cours](/fr/plugins/plugin-settings/#lire-les-options-dans-un-hook), ou `undefined` |
| `ctx.preview`, `ctx.modelOnly`, `ctx.readContent` | Aperçu actif, export seul, lecture des fichiers autorisée |
| `ctx.tags` | Fonctions de [sélection par tags](#filtrer-des-entrees-avec-ctx-tags) |
| `ctx.loadSharp()` | Renvoie une promesse pour la bibliothèque d’images ou `null` si elle manque |
| `ctx.addExpectedOutput(chemin)`, `ctx.addExpectedDir(dossier)` | Vérifient qu’un fichier ou un dossier écrit directement par le plugin existe dans le site généré |

Pour les fichiers publics, utilisez `ctx.writeOutput` dans `onGeneratePages`. Aucune page ne peut être écrite quand `ctx.modelOnly` vaut `true`.

### Filtrer des entrées avec ctx.tags

`onGeneratePages(site, ctx)`

```js
const { collections, rootEntries } = ctx.publicModel
const entries = ctx.tags.collect(collections, rootEntries)
const tags = ctx.tags.normalizeTags("texte, markdown, texte")
const matches = ctx.tags.filter(entries, { tags, mode: "and" })
const labels = ctx.tags.collectAllTags(matches)
```

| `ctx.tags` | Résultat |
| --- | --- |
| `collect(collections, rootEntries)` | Entrées des collections et entrées hors collection |
| `normalizeTags(tags)` | Tableau ou texte séparé par des virgules, sans espaces superflus ni doublons |
| `filter(entries, { tags, mode })` | `"and"` pour tous les tags, `"or"` pour au moins un (par défaut). Liste vide pour toutes les entrées |
| `collectAllTags(entries)` | Tags distincts triés |

## Distribuer un plugin

Regroupez le module, le `README.md` et la licence dans un dossier portant l’identifiant du plugin. Compressez ce dossier. Pour distribuer le site qui en dépend, utilisez une [cartouche de format 2](/fr/reference/cartridge-format/#choisir-le-format).

[Signatures TypeScript complètes](https://tangled.org/artwo.xyz/webette/blob/main/packages/engine/src/plugins/types.ts)
