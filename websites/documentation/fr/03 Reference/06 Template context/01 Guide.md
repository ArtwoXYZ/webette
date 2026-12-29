# Les données dans un modèle

Le fichier d’enveloppe contient le document HTML. Le modèle de mise en page place le contenu à l’intérieur. Un fragment peut servir dans plusieurs modèles. Les chemins qui suivent supposent que `templates.root` vaut `_templates`.

## L’enveloppe HTML

Enregistrez cet exemple dans `_templates/wrapper/wrapper.hbs`. webette choisit le nom du modèle de page avant de lire l’enveloppe.

```hbs
<!doctype html>
<html lang="{{site.lang}}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{displayName entry}} · {{site.title}}</title>
    {{{iconsHead}}}
  </head>
  <body>
    <main>{{> (lookup . "layoutName")}}</main>
    {{{liveReloadScript}}}
  </body>
</html>
```

La variable `iconsHead` contient les liens vers les icônes et `liveReloadScript` le script de l’aperçu. Entourez le texte ordinaire de doubles accolades. Les triples accolades insèrent directement du HTML. Réservez-les aux éléments dont vous connaissez la provenance.

## Sur toutes les pages

- `model` contient les [données du site](/fr/reference/model-and-history/) au complet, y compris les éléments hors menu.
- `site` contient les champs de votre site ainsi que `createdAt`, `updatedAt` et `fingerprint`.
- `collections` réunit les collections. La page d’accueil en reçoit une liste filtrée pour son index.
- `entry` désigne la page courante. Sur un index automatique, elle peut se limiter à un nom et à une adresse.
- `layoutName` donne le nom du fragment choisi et `buildTime` la date de génération du site.
- `templates.assetsBase` est défini si le modèle possède un dossier de ressources.
- `tagPagesEnabled` et `tagScopeByCollection` indiquent les réglages des pages de mots-clés.

## Sur une entrée

Parcourez `blocks` pour afficher le contenu dans l’ordre. webette écarte les blocs marqués `skipRender`. Pour éviter de répéter les images déjà insérées dans un texte Markdown, vous pouvez aussi écarter celles qui portent `content.meta.renderedInline`. L’objet `collection` existe si la page appartient à une collection. Une entrée à la racine n’en a pas.

Les objets facultatifs `prevEntry` et `nextEntry` donnent accès aux pages voisines. Chacun possède un identifiant, un nom, une adresse et parfois un titre d’affichage. L’ordre suit la collection. Les entrées hors menu et les brouillons masqués restent exclus.

```hbs
<nav aria-label="Poursuivre la lecture">
  {{#if prevEntry}}
    <a href="{{prevEntry.route}}">← {{displayName prevEntry}}</a>
  {{/if}}
  {{#if nextEntry}}
    <a href="{{nextEntry.route}}">{{displayName nextEntry}} →</a>
  {{/if}}
</nav>
```

## Sur un index

L’accueil reçoit `rootEntries` et `collections`. L’index d’une collection reçoit `collection` et `entries`. Les deux peuvent aussi recevoir des `blocks` d’introduction venus d’un dossier `index`. Pour les listes destinées aux visiteurs, préférez les listes filtrées. Un [plan de navigation](/fr/reference/navigation-plans/) permet de préciser l’ordre.

## Choisir une mise en page

Ajoutez ce champ dans `templates`, à côté de `root` et `default`. Les fichiers de cet exemple se trouvent dans `_templates/layout`.

```ts
custom: {
  index: {
    root: "layout/home.hbs",
    collections: "layout/section.hbs",
    collection: { posts: "layout/archive.hbs" },
  },
  entry: { "posts/welcome": "layout/letter.hbs" },
},
```

L’accueil essaie `custom.index.root` avant `default.index`. Une collection cherche d’abord une règle à son nom court, puis `custom.index.collections`, puis `default.index`. Pour une entrée de collection, la clé réunit le nom court de la collection et celui de l’entrée. Les pages à la racine utilisent `default.layout`.

Pour réutiliser un même fragment, enregistrez par exemple `partial/byline.hbs` et ajoutez `{{> byline}}` à l’emplacement voulu. Les [fonctions de mise en page](/fr/reference/template-helpers/) vous aideront à présenter les textes, les images et les liens.
