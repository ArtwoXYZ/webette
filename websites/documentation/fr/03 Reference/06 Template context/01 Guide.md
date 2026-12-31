# Contexte des templates

Le **contexte** est l’objet que le moteur passe à Handlebars pour une page. Sur `/articles/`, `entries` est la liste des articles. Sur `/articles/mon-article/`, `entry` désigne l’article ouvert et `blocks` permet d’afficher son contenu.

## Contexte commun

| Expression | Données |
| --- | --- |
| `site` | Champs de `site` dans la configuration, plus `createdAt`, `updatedAt` et `fingerprint`. |
| `entry` | Page courante. Sur un index automatique, parfois seulement `name` et `route`. |
| `collections` | Collections du site. La liste de l’accueil est filtrée. |
| `model` | [Modèle complet](/fr/reference/model-and-history/#retrouver-une-page), y compris les pages hors menu. Pour les liens publics, préférez [`menu`](/fr/reference/navigation-plans/#menu-automatique). |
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

`entry` donne notamment `name`, `description`, `tags`, `route` et les champs ajoutés par les plugins. `collection` existe si la page appartient à une rubrique. La liste `blocks` écarte les blocs marqués `skipRender`. `entry.blocks` conserve les données que la boucle habituelle laisse de côté.

`prevEntry` et `nextEntry` reprennent l’ordre des entrées visibles. Le premier article n’a pas de précédent, le dernier n’a pas de suivant. Essayez ce bloc après `{{> blocks}}` dans `layout/post.hbs` avec [deux articles](/fr/cookbook/write-a-first-post/#creer-un-deuxieme-article).

```hbs
<nav aria-label="Autres articles">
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
- L’index d’une rubrique reçoit `collection` et `entries`. Ces listes destinées aux lecteurs omettent les pages hors menu.
- Les deux index reçoivent aussi `blocks` si l’auteur a créé un [dossier `index`](/fr/features/navigation-and-indexes/#introduire-une-rubrique).
- L’index des tags reçoit `tags`. La page d’un tag reçoit `tag` et `entries`. [Voir les layouts de tags](/fr/features/tags-and-dates/#creer-les-pages-de-tags).

## Choix du layout

Ajoutez ce champ à `templates` dans [`webette.config.ts`](/fr/reference/site-configuration/#templates-et-assets). Créez les fichiers référencés sous `_templates/layout` ou gardez seulement les règles qui vous intéressent.

```ts
custom: {
  index: {
    root: "layout/home.hbs",
    collections: "layout/section.hbs",
    collection: { articles: "layout/archive.hbs" },
  },
  entry: { "articles/mon-article": "layout/article.hbs" },
},
```

| Page | Ordre des règles dans `templates` |
| --- | --- |
| `/` | `custom.index.root` puis `default.index` |
| `/articles/` | `custom.index.collection.articles`, `custom.index.collections` puis `default.index` |
| `/articles/mon-article/` | `custom.entry["articles/mon-article"]` puis `default.layout` |
| `/ma-page/` à la racine | `default.layout` |

Les clés de collection et d’entrée sont des slugs. La clé d’entrée combine les deux slugs, sans `/` au début ou à la fin. Pour essayer une seule règle, [changez le layout de l’accueil](/fr/cookbook/change-the-home-page/#affecter-le-layout-a-l-accueil).
