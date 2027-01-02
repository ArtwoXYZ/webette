# Données des templates

| Page | Variables spécifiques |
| --- | --- |
| [Accueil](#index-et-tags) | `collections`, `rootEntries`, `blocks` |
| [Index d’une collection](#index-et-tags) | `collection`, `entries`, `blocks` |
| [Entrée](#entree) | `entry`, `blocks`, `collection` si elle existe, `prevEntry`, `nextEntry` |
| [Index des tags](#index-et-tags) | `tags` |
| [Page d’un tag](#index-et-tags) | `tag`, `entries` |
| [Erreur](#pages-d-erreur) | Selon le type d’erreur |

[Aide-mémoire Handlebars](/fr/reference/handlebars/) · [Helpers de webette](/fr/reference/template-helpers/)

## Contexte commun

| Champ | Ce qu’il contient |
| --- | --- |
| `site` | Les champs de `site` dans la configuration, plus `createdAt`, `updatedAt` et `fingerprint`. |
| `entry` | L’entrée ou l’index en cours de rendu. Pour un index automatique, cet objet peut se limiter à `name` et `route`. |
| `collections` | Les collections du site. Sur la page d’accueil et les index de collection, cette liste écarte les collections et les entrées non listées. |
| `model` | Le [modèle complet](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index) qui sert à créer la page. Il contient aussi les entrées marquées `unlisted.webt`. Pour les liens publics, utilisez [`menu`](/fr/reference/navigation-plans/#menu-automatique). |
| `layoutName` | Le nom du [partial](/fr/reference/glossary/#partial) choisi comme layout. Pour `layout/entry.hbs`, c’est `entry`. |
| `buildTime` | La date et l’heure de la [génération](/fr/reference/glossary/#build). Pour afficher la date, utilisez [`{{formatDate buildTime}}`](/fr/reference/template-helpers/#dates-et-calculs). |
| `templates.assetsBase` | Le chemin public des ressources du thème, par exemple `/assets`. |
| `iconsHead` | Les balises des icônes à insérer dans `<head>`. |
| `liveReloadScript` | Le script qui actualise l’aperçu. Ce champ est vide quand vous générez le site à publier. |
| `tagPagesEnabled` | Indique si la génération des pages de tags est activée. |
| `tagScopeByCollection` | Indique si les liens des tags dépendent de la collection. |

### Lire les données dans une boucle

Dans `{{#each blocks}}`, `this` désigne le bloc courant.

| Expression | Point de départ |
| --- | --- |
| `{{this.type}}` | Le bloc actuel, par exemple un bloc de type `markdown`. |
| `{{../entry.name}}` | Le contexte qui entoure la boucle, où se trouve l’entrée. |
| `{{@root.site.title}}` | Le contexte initial de la page, même après plusieurs boucles. |

Un partial hérite du contexte de l’appel. `{{> card entry}}` donne l’entrée au partial comme contexte. `{{> card title=entry.name}}` ajoute un champ `title` au contexte courant.

## Wrapper

Le [wrapper](/fr/reference/glossary/#wrapper) reçoit les mêmes données que le layout. `{{> (lookup . "layoutName")}}` insère le [layout choisi](#choix-du-layout). La feuille `style.css` est dans les [assets du thème](/fr/themes/theme-assets/).

Sur l’index d’une collection, `entry.route` et `collection.route` sont identiques. Pour le titre de l’onglet, `{{displayName collection}}` utilise le nom de la collection, même si le dossier `index/` a ses propres blocs.

```hbs
<!doctype html>
<html lang="{{site.lang}}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>
    {{#unless (eq entry.route "/")}}
      {{#if (eq entry.route collection.route)}}
        {{#if collection.isUnlisted}}Accès refusé{{else}}{{displayName collection}}{{/if}}
      {{else}}
        {{displayName entry}}
      {{/if}}
      ·
    {{/unless}}
    {{site.title}}
  </title>
  {{{iconsHead}}}
  {{renderSocialHead}}
  <link rel="stylesheet" href="{{asset 'style.css'}}">
</head>
<body>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

## Entrée

| Champ | Valeur |
| --- | --- |
| `entry.name`, `entry.rawName` | Nom sans numéro, nom du dossier complet |
| `entry.displayName`, `entry.description` | Contenu de `name.webt` et `description.webt`, si présents |
| `entry.route`, `entry.slug` | Adresse de la page, [slug](/fr/reference/glossary/#slug) de l’entrée |
| `entry.tags` | Tableau de tags de `tag.webt` |
| `entry.isDraft`, `entry.isUnlisted` | Indicateurs de [visibilité](/fr/features/draft-ignore-and-unlisted/) |
| `entry.createdAt`, `entry.updatedAt` | Dates de création et de modification |
| `entry.blocks` | Tous les blocs de l’entrée |
| `blocks` | Blocs à afficher, sans ceux marqués `skipRender` |
| `collection` | Collection de l’entrée. Absent hors collection |
| `prevEntry`, `nextEntry` | Entrées visibles précédente et suivante, avec `id`, `name`, `displayName` et `route` |

Un [plugin](/fr/reference/write-a-plugin/#transformentry) peut ajouter des champs à `entry`.

### Entrée précédente et suivante

Les liens suivent l’ordre des entrées de la collection, ou celui des entrées hors collection. Aux extrémités, le champ sans voisin est absent.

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

### Blocs

Dans [`{{#each blocks}}`](/fr/reference/handlebars/#blocs-de-texte-et-images), `type` indique comment lire `content`.

| Champ | Valeur |
| --- | --- |
| `name`, `rawName`, `ext` | Nom du bloc, nom complet, extension |
| `content.raw`, `content.html` | Texte source et HTML produit pour le Markdown |
| `route` | Adresse du [média](/fr/developers/media-in-templates/) |
| `content.data.items` | Liens d’un [bloc navigation](/fr/reference/navigation-plans/) |
| `subBlocks` | Blocs d’un sous-dossier |

## Index et tags

Sur un [index](/fr/features/navigation-and-indexes/), `entry` reprend le contenu du dossier `index/`. Sans ce dossier, l’index automatique fournit seulement `entry.name` et `entry.route`. À l’accueil, ces valeurs sont `Index` et `/`.

Les listes `entries` et `rootEntries` des index omettent les entrées non listées. Dans `{{#each collections}}`, `entries` désigne les entrées de la collection courante, `assets` ses [médias](/fr/features/collection-assets/).

Les [layouts des tags](/fr/developers/tags-in-templates/#creer-les-pages-de-tags) reçoivent aussi `collection` pour les pages propres à une collection.

## Pages d’erreur

| Cas | `entry.name` | `entry.route` |
| --- | --- | --- |
| `404.html`, layout `notFound` | `Not found` | `/404` |
| Collection non listée, layout `accessForbidden` | `Access forbidden` | Adresse de la collection. `collection` reste accessible, sans liste `entries` à afficher |
| Dossier de médias protégé | `Access forbidden` | `/` |

Pour un dossier de médias, seuls `site.title`, `site.lang`, `layoutName`, `entry.name`, `entry.route` et un `liveReloadScript` vide sont fournis, plus `templates.assetsBase` si défini. Le [serveur](/fr/features/sitemap-and-server-settings/) détermine le statut HTTP.

### Traduire le titre de l’onglet

Dans le `<title>` du wrapper, à la place de `{{displayName entry}}`.

```hbs
{{#if (eq entry.route "/404")}}Page introuvable{{else}}{{displayName entry}}{{/if}}
```

## Choix du layout

Dans [`webette.config.ts`](/fr/reference/site-configuration/#templates-et-assets), webette lit les règles de `templates` de gauche à droite dans ce tableau.

| Page | Priorité |
| --- | --- |
| `/` | `custom.index.root` → `default.index` |
| `/infos/` | `custom.index.collection["infos"]` → `custom.index.collections` → `default.index` |
| `/infos/horaires/` | `custom.entry["infos/horaires"]` → `default.layout` |
| `/contact/` hors collection | `default.layout` |

Les clés utilisent les slugs. Les chemins partent de `templates.root`.

```ts
"custom": {
  "index": {
    "root": "layout/home.hbs",
    "collections": "layout/collections.hbs",
    "collection": { "infos": "layout/infos.hbs" }
  },
  "entry": { "infos/horaires": "layout/horaires.hbs" }
},
```

Pour cibler une entrée hors collection dans le layout par défaut, utilisez `{{#if (eq entry.route "/contact/")}}…{{/if}}`.
