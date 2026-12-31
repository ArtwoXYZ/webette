# Contexte des templates

Le [contexte](/fr/reference/glossary/#contexte) est l’ensemble des données que webette transmet à Handlebars pour afficher une page. Les champs disponibles dépendent de la page, puis de l’endroit où vous vous trouvez dans le template.

Prenons un site intitulé **Mon site**. Il contient la collection **Ma collection** et l’entrée **Mon entrée** avec un premier bloc Markdown.

<figure class="scope">
  <div><b>Index de la collection</b><code>collection.name → Ma collection</code><code>entries → liste des entrées</code>
    <div><b>Dans la boucle sur entries</b><code>this.name → Mon entrée</code></div>
  </div>
  <div><b>Page de l’entrée</b><code>entry.name → Mon entrée</code><code>blocks → liste des blocs</code>
    <div><b>Dans la boucle sur blocks</b><code>this.type → markdown</code></div>
  </div>
  <figcaption>À chaque tour de boucle, this désigne l’élément courant. La page détermine quelles listes vous pouvez parcourir.</figcaption>
</figure>

Pour lire les signes dans `{{#each entries}}` ou `{{> blocks}}`, consultez [la syntaxe de Handlebars dans webette](/fr/reference/handlebars/).

## Contexte commun

Ce tableau décrit les pages du site. Les dossiers de médias protégés reçoivent un [contexte réduit](#pages-d-erreur).

| Champ | Ce qu’il contient |
| --- | --- |
| `site` | Les champs de `site` dans la configuration, plus `createdAt`, `updatedAt` et `fingerprint`. |
| `entry` | L’entrée ou l’index en cours de rendu. Pour un index automatique, cet objet peut se limiter à `name` et `route`. |
| `collections` | Les collections du site. La liste de l’accueil est filtrée. |
| `model` | Le [modèle complet](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index), y compris les entrées marquées `unlisted.webt`. Pour les liens publics, préférez [`menu`](/fr/reference/navigation-plans/#menu-automatique). |
| `layoutName` | Le nom du [partial](/fr/reference/glossary/#partial) choisi comme layout. Pour `layout/entry.hbs`, c’est `entry`. |
| `buildTime` | La date et l’heure du [build](/fr/reference/glossary/#build). Pour afficher la date, utilisez [`{{formatDate buildTime}}`](/fr/reference/template-helpers/#dates-et-calculs). |
| `templates.assetsBase` | Le chemin public des ressources du thème, par exemple `/assets`. |
| `iconsHead` | Les balises des icônes à insérer dans `<head>`. |
| `liveReloadScript` | Le script qui actualise l’aperçu. Ce champ est vide quand vous générez le site à publier. |
| `tagPagesEnabled` | Indique si la génération des pages de tags est activée. |
| `tagScopeByCollection` | Indique si les liens des tags dépendent de la collection. |

### Lire les données dans une boucle

À l’intérieur de `{{#each blocks}}`, le contexte devient le bloc en cours. Si vous ouvrez cette boucle dans le layout d’une entrée, vous avez trois points de départ.

| Expression | Point de départ |
| --- | --- |
| `{{this.type}}` | Le bloc actuel, par exemple un bloc de type `markdown`. |
| `{{../entry.name}}` | Le contexte qui entoure la boucle, où se trouve l’entrée. |
| `{{@root.site.title}}` | Le contexte initial de la page, même après plusieurs boucles. |

Pour le premier bloc de **Mon entrée**, ces trois expressions donnent `markdown`, **Mon entrée** et **Mon site**.

Un partial reçoit le contexte de l’endroit où vous l’appelez. Par exemple, dans le layout d’une entrée, `{{> blocks}}` donne au [partial `blocks.hbs`](/fr/developers/templates/#creer-un-partial) accès à la liste `blocks`. Dans ce fichier, une boucle `{{#each blocks}}` peut donc parcourir les blocs de l’entrée.

Pour préciser la liste à passer depuis le layout, écrivez `{{> blocks blocks=blocks}}`. Ici, `{{> blocks}}` suffit. Les deux appels transmettent les blocs destinés à l’affichage.

> [!WARNING]
> `entry.blocks` contient aussi les blocs écartés par [`ignore.webt`](/fr/features/draft-ignore-and-unlisted/#ecarter-un-bloc). Avec le partial du cours, passer cette liste complète réafficherait ces blocs.

## Wrapper

Le [wrapper](/fr/reference/glossary/#wrapper) entoure chaque page. Dans `<main>`, `lookup` lit le nom du layout que webette a choisi. Le signe `>` insère le partial correspondant.

[Lire cette expression de l’intérieur vers l’extérieur](/fr/reference/handlebars/#choisir-le-partial-selon-la-page).

```hbs
<!doctype html>
<html lang="{{site.lang}}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>
    {{#unless (eq entry.route "/")}}
      {{displayName entry}} ·
    {{/unless}}
    {{site.title}}
  </title>
  {{{iconsHead}}}
  <link rel="stylesheet" href="{{asset 'style.css'}}">
</head>
<body>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

Les [triples accolades](/fr/reference/handlebars/#inserer-du-html) insèrent les balises que webette prépare pour les icônes et l’aperçu. Le [cours sur les thèmes](/fr/developers/templates/#relier-le-css-au-wrapper) montre comment ajouter le bandeau et le CSS.

## Entrée

`entry` donne notamment `name`, `description`, `tags`, `route` et les champs ajoutés par les plugins. `collection` existe si l’entrée appartient à une collection.

La liste `blocks` écarte les blocs marqués `skipRender`. `entry.blocks` conserve les données que la boucle habituelle laisse de côté.

`prevEntry` et `nextEntry` reprennent l’ordre des entrées visibles. La première n’a pas d’entrée précédente, la dernière n’a pas d’entrée suivante.

Pour ajouter les liens en bas de chaque entrée, placez cet extrait dans le layout d’entrée, après la liste des blocs. Il faut au moins deux entrées visibles dans la collection pour voir un lien.

```hbs
<nav aria-label="Autres entrées">
  {{#if prevEntry}}
    <a href="{{prevEntry.route}}">← {{displayName prevEntry}}</a>
  {{/if}}
  {{#if nextEntry}}
    <a href="{{nextEntry.route}}">{{displayName nextEntry}} →</a>
  {{/if}}
</nav>
```

## Index et tags

- L’accueil reçoit `rootEntries` et `collections`. Une boucle sur `collections` peut ensuite lire les `entries` de chaque collection.
- L’index d’une collection reçoit `collection` et `entries`. Ces listes destinées aux lecteurs omettent les entrées marquées `unlisted.webt`.
- Les deux index reçoivent aussi `blocks` si l’auteur a créé un [dossier `index`](/fr/features/navigation-and-indexes/#presenter-une-collection).
- L’index des tags reçoit `tags`. La page d’un tag reçoit `tag` et `entries`. [Voir les layouts de tags](/fr/developers/tags-in-templates/#creer-les-pages-de-tags).

Lorsqu’un dossier `index` existe, `entry` reprend ses données, avec l’adresse de la page pour `route`. Sans ce dossier, le moteur fournit seulement `name` et `route`. À l’accueil, ils valent `Index` et `/`. Pour **Ma collection**, ils valent `Ma collection` et `/ma-collection/`.

## Pages d’erreur

Dans le [wrapper du cours](/fr/developers/first-site/#donner-un-titre-a-l-onglet), l’onglet affiche le nom de `entry` suivi du titre du site, sauf si `entry.route` vaut `/`. Le titre dans le corps de la page vient du layout.

| Page | `entry.name` et `entry.route` | Autres données |
| --- | --- | --- |
| `404.html` avec `notFound` | `Not found` et `/404` | Pas de `collection`. L’onglet affiche **Not found · Mon site**. |
| Index d’une collection non listée avec `accessForbidden` | `Access forbidden` et l’adresse de la collection | `collection` contient encore les données de la collection. Le layout ne reçoit pas de liste `entries` à afficher. |
| Dossier de médias protégé avec `accessForbidden` | `Access forbidden` et `/` | Contexte réduit, sans `collection` ni `model`. On dispose du titre et de la langue du site. L’onglet affiche **Mon site**. |

Pour un dossier de médias, le wrapper et le layout reçoivent uniquement `site.title`, `site.lang`, `layoutName`, `entry.name`, `entry.route` et un `liveReloadScript` vide. `templates.assetsBase` s’y ajoute si le chemin des assets est défini. Un lien vers l’accueil peut donc utiliser `site.title` même ici.

Le [serveur web](/fr/features/sitemap-and-server-settings/) détermine le statut HTTP.

### Traduire le titre de l’onglet

Dans le `<title>` du wrapper du cours, remplacez la ligne `{{displayName entry}} ·` par celle-ci.

```hbs
{{#if (eq entry.route "/404")}}Page introuvable{{else}}{{displayName entry}}{{/if}} ·
```

Le test porte sur `entry.route`. Après le build, l’onglet de `404.html` affiche **Page introuvable · Mon site**. Les autres entrées gardent leur titre.

## Choix du layout

Ajoutez ce champ à `templates` dans [`webette.config.ts`](/fr/reference/site-configuration/#templates-et-assets). Créez les fichiers référencés sous `_templates/layout` ou gardez seulement les règles qui vous intéressent.

```ts
"custom": {
  "index": {
    "root": "layout/home.hbs",
    "collections": "layout/section.hbs",
    "collection": { "ma-collection": "layout/archive.hbs" }
  },
  "entry": { "ma-collection/mon-entree": "layout/project.hbs" }
},
```

| Page | Ordre des règles dans `templates` |
| --- | --- |
| `/` | `custom.index.root` puis `default.index` |
| `/ma-collection/` | `custom.index.collection["ma-collection"]`, `custom.index.collections` puis `default.index` |
| `/ma-collection/mon-entree/` | `custom.entry["ma-collection/mon-entree"]` puis `default.layout` |
| `/ma-page/` à la racine | `default.layout` |

Les clés de collection et d’entrée utilisent des [slugs](/fr/reference/glossary/#slug). La clé d’entrée combine les deux slugs, sans `/` au début ou à la fin. Pour essayer une seule règle, [changez le layout de l’accueil](/fr/cookbook/change-the-home-page/#affecter-le-layout-a-l-accueil).

`custom.entry` s’applique uniquement aux entrées d’une collection. Pour distinguer une entrée à la racine, vous pouvez tester son adresse dans le layout par défaut avec `{{#if (eq entry.route "/ma-page/")}}…{{/if}}`.
