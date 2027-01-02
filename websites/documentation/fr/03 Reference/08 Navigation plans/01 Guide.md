# Menus et navigation.webt

Un **plan de navigation** décrit les liens, leur ordre et leurs niveaux. Le [thème](/fr/reference/glossary/#theme) utilise ce plan pour afficher un menu.

Pour reprendre automatiquement l’organisation de vos dossiers, utilisez `{{#menu}}` dans un template. Pour choisir les liens depuis une entrée ou un index, vous pouvez y ajouter un fichier `navigation.webt`. Dans les deux cas, vous obtenez une liste `items` que le [même partial](#rendu-des-liens) peut afficher.

Pour une simple sélection de liens sans toucher au thème, [écrivez une liste de lecture](/fr/cookbook/make-a-reading-list/#choisir-les-liens).

## Menu automatique

Créez d’abord le [partial qui affiche les liens](#rendu-des-liens). Ajoutez cet appel au [wrapper](/fr/reference/glossary/#wrapper) pour afficher le menu sur toutes les pages. Si un layout contient déjà une boucle `{{#menu}}…{{/menu}}`, retirez-la pour éviter d’afficher le menu deux fois.

```hbs
{{#menu}}
  {{> navigation-items items=items}}
{{/menu}}
```

Le [helper](/fr/reference/glossary/#helper) fournit `items`, les données de navigation (`entry`, `collection`, `current`) et, si elle existe dans le menu, `currentCollectionItem`. Sur chaque élément, `isCurrent` marque la page ouverte et `isActive` sa branche.

**Ordre.** Si les entrées et les collections sont [triées par nom](/fr/reference/site-configuration/#tri) dans le même sens, un seul dossier numéroté suffit pour les classer ensemble à ce niveau.

Avec le tri croissant, `01 Ma collection` précède `02 Contact`. Les dossiers sans numéro viennent ensuite, par ordre alphabétique. Le tri décroissant inverse cet ordre.

Si aucun dossier n’a de numéro à ce niveau, si les deux tris vont en sens opposé ou si l’un des deux se fait par date, les entrées précèdent les collections.

## Liste manuelle

Depuis **Mon autre entrée**, on veut pouvoir revenir à **Mon entrée**. Les deux dossiers se trouvent dans **Ma collection**. Si vous n’avez que `01 Mon entrée`, créez `02 Mon autre entrée` à côté, avec un bloc de texte `01 Texte.md`. Les deux entrées doivent être visibles.

Placez `navigation.webt` dans **02 Mon autre entrée**. Vérifiez que le thème sait [afficher un bloc de navigation](#afficher-un-bloc-navigation).

Ce menu contient un titre de groupe, un lien vers la collection et un autre vers l’entrée. Le texte de chaque lien peut différer du nom du dossier.

```navigation
name: À lire
- title: Dans ce site
  - collection: Ma collection
    - title: Mettre du texte en gras, entry: Mon entrée
```

Commencez à la marge. Un tiret ouvre un élément. Deux espaces de plus créent un niveau.

`title` seul est un intitulé sans lien. `collection` et `entry` acceptent le nom ou le slug. Une entrée hérite de la collection la plus proche. L’ordre est celui des lignes.

Pour ajouter l’entrée hors collection **Contact**, écrivez `- entry: Contact` sur une nouvelle ligne, sans espace avant le tiret. Comme aucune collection n’est indiquée à ce niveau, webette cherche `Contact` directement dans le dossier du site.

## Options et filtres

Un fichier vide ou un simple `name:` produit le menu automatique du site. La première valeur non vide de `name:` fournit `content.data.name`. Sans nom, ce champ est absent. Le template ci-dessous donne alors au menu le nom accessible « Navigation ».

Pour limiter la liste automatique à la collection courante, placez ce contenu dans le même fichier à la place du précédent.

```navigation
name: Dans cette collection
mode: collection
collection: current
hide collections: true
```

Vous pouvez remplacer `current` par `Ma collection`. Placez les options avant le premier élément. Le helper accepte les mêmes options en camelCase. Par exemple, `{{#menu hideEntries=true}}` affiche uniquement les collections.

| Dans `navigation.webt` | Dans `menu` | Effet |
| --- | --- | --- |
| `hide collections: true` | `hideCollections=true` | Remonte les entrées d’un niveau. |
| `hide entries: true` | `hideEntries=true` | Conserve les collections seules. |
| `collections link: false` | `collectionsLink=false` | Le partial affiche le titre des collections sans lien. |
| `entries link: false` | `entriesLink=false` | Le partial affiche le titre des entrées sans lien. |
| `exclude collections: ma-collection` | `excludeCollections="ma-collection"` | Retire une collection. Séparez plusieurs slugs par des virgules. |
| `exclude entries: ma-collection/mon-entree` | `excludeEntries="ma-collection/mon-entree"` | Retire cette entrée. Un slug sans collection vise toutes ses occurrences. |
| `include drafts: false` | `includeDrafts=false` | Retire les brouillons du menu en aperçu. |
| `include unlisted: true` | `includeUnlisted=true` | Inclut les entrées marquées `unlisted.webt`. À réserver aux listes qui doivent les montrer. |

Pour essayer les filtres, rétablissez la [liste manuelle](#liste-manuelle) dans **Mon autre entrée**. Placez `unlisted.webt` dans **Mon entrée**. Le lien **Mettre du texte en gras** disparaît de la page de **Mon autre entrée**, même si vous l’avez écrit vous-même.

Pour afficher ce lien volontairement, ajoutez `include unlisted: true` au début de `navigation.webt`. Cette option vaut pour le plan entier. Un lien saisi dans un paragraphe Markdown échappe à ces filtres.

Retirez `unlisted.webt` et l’option `include unlisted` après cet essai.

## Rendu des liens

Chaque élément a un titre ou une cible, parfois des enfants dans `children`. Ce partial s’appelle lui-même pour chaque niveau et respecte `link: false`.

**`_templates/partial/navigation-items.hbs`**

```hbs
<ul>
  {{#each items}}
    <li>
      {{#if route}}{{#unless (eq link false)}}
        <a href="{{route}}"{{#if isCurrent}} aria-current="page"{{/if}}>
      {{/unless}}{{/if}}
      {{#if title}}{{title}}{{else if entry}}{{displayName entry}}{{else}}{{displayName collection}}{{/if}}
      {{#if route}}{{#unless (eq link false)}}</a>{{/unless}}{{/if}}
      {{#if children}}{{> navigation-items items=children}}{{/if}}
    </li>
  {{/each}}
</ul>
```

## Afficher un bloc navigation

Le numéro d’un bloc fixe sa position dans les données. Le thème choisit où le placer sur la page.

Dans `_templates/layout/entry.hbs`, placez la boucle suivante après `{{> blocks}}`. Ici, le partial du cours affiche d’abord les textes et les médias. La seconde boucle affiche ensuite les menus. Même `01 navigation.webt` apparaît donc après `02 Texte.md`.

Avec la liste manuelle ci-dessus, ouvrez **Mon autre entrée** et vérifiez que **Mettre du texte en gras** mène à `/ma-collection/mon-entree/`.

```hbs
{{#each blocks}}
  {{#if (eq type "navigation")}}
    <nav aria-label="{{#if content.data.name}}{{content.data.name}}{{else}}Navigation{{/if}}">
      {{> navigation-items items=content.data.items}}
    </nav>
  {{/if}}
{{/each}}
```
