# Contexte des templates

Le **contexte** est l’objet que le moteur passe à Handlebars pour produire une page HTML. Sur l’index `/ma-collection/`, `entries` contient la liste des entrées. Sur `/ma-collection/mon-entree/`, `entry` désigne l’entrée **Mon entrée** et `blocks` contient ses blocs.

## Contexte commun

| Expression | Données |
| --- | --- |
| `site` | Champs de `site` dans la configuration, plus `createdAt`, `updatedAt` et `fingerprint`. |
| `entry` | L’entrée ou l’index en cours de rendu. Pour un index automatique, cet objet peut se limiter à `name` et `route`. |
| `collections` | Collections du site. La liste de l’accueil est filtrée. |
| `model` | [Modèle complet](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index), y compris les entrées hors menu. Pour les liens publics, préférez [`menu`](/fr/reference/navigation-plans/#menu-automatique). |
| `layoutName`, `buildTime` | Nom du partial choisi pour la page et date du build. |
| `templates.assetsBase` | Base publique des ressources du thème, si elle existe. |
| `iconsHead`, `liveReloadScript` | Balises des icônes et script qui recharge l’aperçu. |
| `tagPagesEnabled`, `tagScopeByCollection` | Génération des pages de tags et portée des liens. |

Dans `{{#each blocks}}`, `this` désigne le bloc, `../entry` remonte d’un niveau et `@root.site.title` repart du contexte initial. Un partial reçoit le contexte courant. Avec `{{> blocks blocks=entry.blocks}}`, vous lui passez explicitement une autre liste.

## Wrapper

`_templates/wrapper/wrapper.hbs` entoure chaque page. Ici `lookup` lit le nom du layout que webette a choisi, puis `>` insère ce partial dans `<main>`.

```hbs
<!doctype html>
<html lang="{{site.lang}}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{#unless (eq entry.route "/")}}{{displayName entry}} · {{/unless}}{{site.title}}</title>
  {{{iconsHead}}}
  <link rel="stylesheet" href="{{asset 'style.css'}}">
</head>
<body>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

Les doubles accolades échappent le texte. Les triples insèrent du HTML tel quel. Réservez-les aux balises dont vous maîtrisez la provenance. [Créer un thème](/fr/developers/templates/#relier-le-css-au-wrapper) montre comment partager le bandeau et le CSS.

## Entrée

`entry` donne notamment `name`, `description`, `tags`, `route` et les champs ajoutés par les plugins. `collection` existe si l’entrée appartient à une collection. La liste `blocks` écarte les blocs marqués `skipRender`. `entry.blocks` conserve les données que la boucle habituelle laisse de côté.

`prevEntry` et `nextEntry` reprennent l’ordre des entrées visibles. La première n’a pas d’entrée précédente, la dernière n’a pas d’entrée suivante. Essayez ce bloc après `{{> blocks}}` dans `layout/entry.hbs` avec [deux entrées](/fr/cookbook/write-a-first-post/#creer-une-deuxieme-entree).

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
- L’index d’une collection reçoit `collection` et `entries`. Ces listes destinées aux lecteurs omettent les entrées hors menu.
- Les deux index reçoivent aussi `blocks` si l’auteur a créé un [dossier `index`](/fr/features/navigation-and-indexes/#presenter-une-collection).
- L’index des tags reçoit `tags`. La page d’un tag reçoit `tag` et `entries`. [Voir les layouts de tags](/fr/features/tags-and-dates/#creer-les-pages-de-tags).

## Choix du layout

Ajoutez ce champ à `templates` dans [`webette.config.ts`](/fr/reference/site-configuration/#templates-et-assets). Créez les fichiers référencés sous `_templates/layout` ou gardez seulement les règles qui vous intéressent.

```ts
custom: {
  index: {
    root: "layout/home.hbs",
    collections: "layout/section.hbs",
    collection: { "ma-collection": "layout/archive.hbs" },
  },
  entry: { "ma-collection/mon-entree": "layout/project.hbs" },
},
```

| Page | Ordre des règles dans `templates` |
| --- | --- |
| `/` | `custom.index.root` puis `default.index` |
| `/ma-collection/` | `custom.index.collection["ma-collection"]`, `custom.index.collections` puis `default.index` |
| `/ma-collection/mon-entree/` | `custom.entry["ma-collection/mon-entree"]` puis `default.layout` |
| `/ma-page/` à la racine | `default.layout` |

Les clés de collection et d’entrée sont des slugs. La clé d’entrée combine les deux slugs, sans `/` au début ou à la fin. Pour essayer une seule règle, [changez le layout de l’accueil](/fr/cookbook/change-the-home-page/#affecter-le-layout-a-l-accueil).
