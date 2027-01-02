## Indiquer où trouver les templates

Un **[template](/fr/reference/glossary/#template)** est un fichier qui décrit comment afficher le contenu du site en HTML. Celui qui organise le contenu d’un type de page s’appelle un [layout](/fr/reference/glossary/#layout).

Dans `mon-site`, à côté de `index` et de `Ma collection`, créez un dossier `_templates`. À l’intérieur, créez deux dossiers, `layout` et `wrapper`.

Revenez dans `mon-site` et créez le fichier de configuration `webette.config.ts`.

**`webette.config.ts`**

```ts
export default {
  "site": {
    "title": "Mon site",
    "lang": "fr"
  },
  "templates": {
    "root": "_templates",
    "assets": {
      "dir": "assets",
      "publicBase": "/assets"
    },
    "default": {
      "wrapper": "wrapper/wrapper.hbs",
      "layout": "layout/entry.hbs",
      "index": "layout/index.hbs",
      "notFound": "layout/not-found.hbs",
      "accessForbidden": "layout/access-forbidden.hbs"
    }
  },
  "tags": {
    "generatePages": false
  }
};
```

Vous venez de donner un titre à votre site, **Mon site**, et de choisir le dossier de vos templates, `_templates`. C’est la valeur de `templates.root`.

Les cinq chemins de `templates.default` partent de ce dossier. Par exemple, la ligne `"layout": "layout/entry.hbs"` indique à webette où trouver le layout des entrées. Vous allez maintenant créer ces cinq fichiers.

## Lire une ligne de Handlebars

Dans un fichier `.hbs`, vous pouvez mêler du HTML et des expressions [Handlebars](/fr/reference/handlebars/). webette fournit les données de la page à Handlebars, qui remplace les expressions entre doubles accolades par leur valeur.

Pour afficher le titre du site dans un lien vers l’accueil, il suffit de le lire dans la configuration avec `{{site.title}}`.

| Dans le template | Dans la page HTML |
| --- | --- |
| `<a href="/">{{site.title}}</a>` | `<a href="/">Mon site</a>` |

Le point dans `site.title` indique qu’on lit le champ `title` de `site`. De la même façon, `site.lang` donne `fr`. Handlebars est intégré à webette.

## Afficher les index et l’entrée

### Afficher le titre et les blocs d’une entrée

Dans `_templates/layout`, créez `entry.hbs`. Ce layout reçoit l’entrée dans `entry` et la liste de ses blocs dans `blocks`.

- `{{displayName entry}}` appelle un [helper](/fr/reference/glossary/#helper), une fonction fournie par webette. Ici, elle donne le titre **Mon entrée**, sans le numéro.
- `{{#each blocks}}` ouvre une [boucle](/fr/reference/handlebars/#parcourir-une-liste). Handlebars répète ce qui se trouve entre cette ligne et `{{/each}}` pour chaque bloc.
- Dans la boucle, `content.html` contient le texte que webette a converti en HTML. Les triples accolades permettent de conserver les balises.

**`_templates/layout/entry.hbs`**

```hbs
<h1>{{displayName entry}}</h1>
{{#each blocks}}
  {{{content.html}}}
{{/each}}
```

Ainsi, `**en gras**` devient `<strong class="webt-md">en gras</strong>`. Avec deux accolades, on lirait les balises à l’écran. [Réservez les triples accolades au HTML de confiance](/fr/reference/handlebars/#inserer-du-html).

### Distinguer les deux index

Un seul layout, `index.hbs`, servira aux deux index. La [condition](/fr/reference/handlebars/#choisir-entre-deux-cas) `{{#if collection}}` permet de savoir lequel afficher.

- Sur l’index de la collection, `collection` contient **Ma collection**. On affiche son titre et la liste de ses entrées.
- À l’accueil, on passe à la partie qui suit `{{else}}`. On affiche le titre du site et la liste des collections.

Entre le titre et la liste, la boucle sur `blocks` affiche la phrase de bienvenue à l’accueil. L’index de **Ma collection** n’a aucun bloc.

### Créer un lien par entrée

Sur l’index de **Ma collection**, la boucle `{{#each entries}}` crée un lien par entrée. À l’accueil, `{{#each collections}}` fait la même chose pour les collections.

Créez `index.hbs` à côté de `entry.hbs`. Voici le fichier complet.

**`_templates/layout/index.hbs`**

```hbs
<h1>
  {{#if collection}}
    {{displayName collection}}
  {{else}}
    {{site.title}}
  {{/if}}
</h1>
{{#each blocks}}
  {{{content.html}}}
{{/each}}
<ul>
  {{#if collection}}
    {{#each entries}}
      <li><a href="{{route}}">{{displayName this}}</a></li>
    {{/each}}
  {{else}}
    {{#each collections}}
      <li><a href="{{route}}">{{displayName this}}</a></li>
    {{/each}}
  {{/if}}
</ul>
```

Dans la boucle sur `entries`, `this` désigne l’entrée en cours, `{{route}}` donne son adresse et `{{displayName this}}` son titre. Pour l’instant, vous avez une seule entrée. Vous obtiendrez donc un seul lien.

```html
<li><a href="/ma-collection/mon-entree/">Mon entrée</a></li>
```

## Écrire le HTML commun

Les deux layouts décrivent ce qui change d’une page à l’autre. Le **[wrapper](/fr/reference/glossary/#wrapper)** contient le HTML qu’elles partagent. C’est là que vous allez ajouter le lien vers l’accueil.

### Insérer le bon layout

Dans Handlebars, le signe `>` sert à insérer un autre template, appelé [partial](/fr/reference/glossary/#partial). Avec `{{> entry}}`, on insérerait toujours `entry.hbs`. Il nous faut aussi pouvoir insérer `index.hbs`.

Pour chaque page, webette donne le nom du layout à utiliser dans `layoutName`. L’expression `{{> (lookup . "layoutName")}}` lit ce nom dans les données de la page (`.`), puis insère [le template correspondant](/fr/reference/handlebars/#inserer-un-partial).

### Donner un titre à l’onglet

À l’accueil, on veut lire **Mon site** dans l’onglet du navigateur. Sur la page de l’entrée, on veut lire **Mon entrée · Mon site**.

Dans `{{#unless (eq entry.route "/")}}`, le helper `eq` vérifie si l’adresse de la page est `/`. Le helper `unless` affiche ce qui le suit jusqu’à `{{/unless}}` si la réponse est non. Ainsi, seul le nom du site apparaît à l’accueil.

### Assembler le wrapper

Dans `_templates/wrapper`, créez `wrapper.hbs`. Vous y retrouvez le titre de l’onglet, le lien vers l’accueil et le layout dans `<main>`. À la fin, `{{{liveReloadScript}}}` permet d’actualiser l’aperçu quand vous enregistrez un fichier.

**`_templates/wrapper/wrapper.hbs`**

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
</head>
<body>
  <a href="/">{{site.title}}</a>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

## Prévoir les erreurs

Dans `_templates/layout`, ajoutez les deux derniers fichiers indiqués dans la configuration. Le premier sert quand la page demandée n’existe pas. Le second s’affiche quand webette masque la liste des fichiers d’un dossier.

**`_templates/layout/not-found.hbs`**

```hbs
<h1>Page introuvable</h1>
```

**`_templates/layout/access-forbidden.hbs`**

```hbs
<h1>Accès refusé</h1>
```
