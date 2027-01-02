# Handlebars

## Champs d’une entrée

| Donnée | Page de l’entrée | Dans `{{#each entries}}` |
| --- | --- | --- |
| Titre affiché | `{{displayName entry}}` | `{{displayName this}}` |
| Nom sans numéro | `{{entry.name}}` | `{{name}}` |
| Nom du dossier | `{{entry.rawName}}` | `{{rawName}}` |
| Résumé | `{{entry.description}}` | `{{description}}` |
| Titre de `name.webt` seul | `{{entry.displayName}}` | `{{this.displayName}}` |
| Adresse (URL) | `{{entry.route}}` | `{{route}}` |
| Slug | `{{entry.slug}}` | `{{slug}}` |
| Date de création | `{{formatDate entry.createdAt}}` | `{{formatDate createdAt}}` |
| Date de modification | `{{formatDate entry.updatedAt}}` | `{{formatDate updatedAt}}` |
| Brouillon | `{{#if entry.isDraft}}Brouillon{{/if}}` | `{{#if isDraft}}Brouillon{{/if}}` |
| Non listée | `{{#if entry.isUnlisted}}Non listée{{/if}}` | Absente de la liste de l’index |
| Nombre de blocs | `{{entry.blocks.length}}` | `{{blocks.length}}` |

[`displayName`](/fr/reference/template-helpers/#noms-et-valeurs) utilise `name.webt` ou, à défaut, le nom sans numéro. Un champ absent, comme `description` sans `description.webt`, n’affiche rien.

## Parcourir une liste `{{# }}` `{{/ }}`

`each` · Entrées de l’index d’une collection

```hbs
{{#each entries}}
  <a href="{{route}}">{{displayName this}}</a>
{{else}}
  <p>Aucune entrée.</p>
{{/each}}
```

### Collections et entrées

Accueil · `as |collection|` et `as |entry|` nomment les éléments des deux boucles.

```hbs
{{#each collections as |collection|}}
  <h2><a href="{{collection.route}}">{{displayName collection}}</a></h2>
  {{#each collection.entries as |entry|}}
    <a href="{{entry.route}}">{{displayName entry}}</a>
  {{/each}}
{{/each}}
```

### Entrées hors collection

Accueil

```hbs
{{#each rootEntries}}
  <a href="{{route}}">{{displayName this}}</a>
{{/each}}
```

### Tags

Page d’une entrée

```hbs
{{#each entry.tags}}
  {{this}}{{#unless @last}}, {{/unless}}
{{/each}}
```

### Blocs de texte et images

Entrée ou index · `blocks` exclut les blocs marqués `skipRender`. Sur la page d’une entrée, `entry.blocks` les contient tous.

```hbs
{{#each blocks}}
  {{#if (eq type "markdown")}}
    {{{content.html}}}
  {{else if (eq type "image")}}
    {{#unless content.meta.renderedInline}}
      {{image this alt=name}}
    {{/unless}}
  {{/if}}
{{/each}}
```

[Audio et vidéo](/fr/developers/media-in-templates/) · [Liens vers les tags](/fr/developers/tags-in-templates/) · [Filtrer les entrées](/fr/reference/template-helpers/#tags)

## Site et collection

| Donnée | Sur la page | Dans `{{#each collections}}` |
| --- | --- | --- |
| Titre du site | `{{site.title}}` | `{{@root.site.title}}` |
| Langue du site | `{{site.lang}}` | `{{@root.site.lang}}` |
| Adresse du site, si configurée | `{{site.url}}` | `{{@root.site.url}}` |
| Titre de la collection | `{{displayName collection}}` | `{{displayName this}}` |
| Nom de la collection sans numéro | `{{collection.name}}` | `{{name}}` |
| Adresse de la collection | `{{collection.route}}` | `{{route}}` |
| Résumé de la collection | `{{collection.description}}` | `{{description}}` |

Sur la page d’une entrée, `collection` désigne la collection qui la contient. À l’accueil, [parcourez les collections](#collections-et-entrees).

## Lire une valeur `{{ }}`

Dans `{{#each entries}}`, `this` désigne l’entrée en cours. Chaque boucle imbriquée change le [contexte](/fr/reference/template-context/#lire-les-donnees-dans-une-boucle).

| Dans la boucle sur les entrées d’un index de collection | Expression |
| --- | --- |
| Adresse de l’entrée | `{{this.route}}` |
| Titre de la collection parente | `{{displayName ../collection}}` |
| Nom de la collection parente sans numéro | `{{../collection.name}}` |
| Titre du site, à toute profondeur | `{{@root.site.title}}` |
| Position à partir de 0 | `{{@index}}` |
| Position à partir de 1 | `{{add @index 1}}` |
| Premier élément | `{{#if @first}}Premier{{/if}}` |
| Dernier élément | `{{#if @last}}Dernier{{/if}}` |

## Choisir entre deux cas

```hbs
{{#if entry.description}}
  <p>{{entry.description}}</p>
{{else}}
  <p>Sans résumé</p>
{{/if}}
```

| Condition | Rendu |
| --- | --- |
| `{{#if entry.isDraft}}Brouillon{{/if}}` | Mention sur un brouillon |
| `{{#unless entry.description}}Sans résumé{{/unless}}` | Texte de remplacement si le résumé est vide |
| `{{#with entry}}{{name}}{{/with}}` | Nom de l’entrée. À l’intérieur de `with`, `this` désigne l’entrée. |

### Passer le résultat à un autre helper `( )`

`(eq entry.route "/")` teste si la page est l’accueil. Dans l’en-tête du site, le titre sert de lien vers l’accueil depuis les autres pages.

```hbs
{{#if (eq entry.route "/")}}
  {{site.title}}
{{else}}
  <a href="/">{{site.title}}</a>
{{/if}}
```

## Insérer un partial `{{> }}`

| Fichier du thème | Appel |
| --- | --- |
| `partial/blocks.hbs` avec le contexte courant | `{{> blocks}}` |
| `partial/card.hbs` avec une entrée | `{{> card entry}}` |
| `partial/card.hbs` dans `{{#each entries}}` | `{{> card this}}` |

### Choisir le partial selon la page `{{> ( )}}`

Dans le [wrapper](/fr/reference/template-context/#wrapper), `lookup` lit le nom du layout choisi par webette.

```hbs
<main>{{> (lookup . "layoutName")}}</main>
```

## Insérer du HTML `{{{ }}}`

| Dans `{{#each blocks}}` | Rendu |
| --- | --- |
| `{{content.raw}}` | Texte source |
| `{{content.html}}` | HTML affiché comme texte, balises visibles |
| `{{{content.html}}}` | HTML interprété par le navigateur |

Réservez les triples accolades au HTML de confiance. Pour les noms et les descriptions, gardez les doubles accolades.

[Données par type de page](/fr/reference/template-context/) · [Helpers de webette](/fr/reference/template-helpers/) · [Syntaxe Handlebars](https://handlebarsjs.com/guide/)
