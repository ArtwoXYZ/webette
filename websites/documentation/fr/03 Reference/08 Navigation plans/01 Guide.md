# Menus et navigation.webt

Il y a deux sources possibles pour les liens d’un [thème](/fr/reference/glossary/#theme).

Avec `{{#menu}}`, le développeur construit le menu à partir des dossiers du site. Avec `navigation.webt`, l’auteur de la page choisit aussi les liens, l’ordre et les niveaux. Les deux fournissent un tableau `items` que le [même partial](#rendu-des-liens) peut afficher.

Pour une simple sélection de liens sans toucher au thème, [écrivez une liste de lecture](/fr/cookbook/make-a-reading-list/#choisir-les-liens).

## Menu automatique

Une fois le partial créé, placez ce bloc dans le wrapper pour obtenir un menu sur toutes les pages. Dans [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), retirez alors le bloc `{{#menu}}…{{/menu}}` du layout `index.hbs` pour éviter le doublon à l’accueil.

```hbs
{{#menu}}
  {{> navigation-items items=items}}
{{/menu}}
```

Le [helper](/fr/reference/glossary/#helper) fournit `items`, les données de navigation (`entry`, `collection`, `current`) et, si elle existe dans le menu, `currentCollectionItem`. Sur chaque élément, `isCurrent` marque la page ouverte et `isActive` sa branche.

**Ordre.** Avec un [tri par nom](/fr/reference/site-configuration/#tri) dans le même sens, les dossiers numérotés d’un niveau partagent le même ordre. `01 Ma collection` passe avant `02 Ma page`.

Sans numéro, avec des sens différents ou avec un tri par date, les entrées précèdent les collections.

## Liste manuelle

Dans `Ma collection/01 Mon entrée/navigation.webt`, cet exemple crée un titre de groupe, un lien de collection et un lien vers l’entrée sous un autre intitulé. Le thème du cours doit d’abord [afficher le bloc](#afficher-un-bloc-navigation).

```text
name: À lire
- title: Mes semis
  - collection: Ma collection
    - title: Préparer les pots, entry: Mon entrée
```

Commencez à la marge. Un tiret ouvre un élément. Deux espaces de plus créent un niveau.

`title` seul est un intitulé sans lien. `collection` et `entry` acceptent le nom ou le slug. Une entrée hérite de la collection la plus proche. L’ordre est celui des lignes.

## Options et filtres

Au début du fichier, la première valeur `name:` non vide donne `content.data.name`. Un fichier vide ou un simple nom produit le menu automatique du site.

Pour limiter la liste automatique à la collection courante, placez ce contenu dans le même fichier à la place du précédent.

```text
name: Dans cette collection
mode: collection
collection: current
hide collections: true
```

Vous pouvez remplacer `current` par `Ma collection`. Placez les options avant le premier élément. Dans le helper, passez-les ainsi, `{{#menu hideEntries=true}}`.

| Dans `navigation.webt` | Dans `menu` | Effet |
| --- | --- | --- |
| `hide collections: true` | `hideCollections=true` | Remonte les entrées d’un niveau. |
| `hide entries: true` | `hideEntries=true` | Conserve les collections seules. |
| `collections link: false` | `collectionsLink=false` | Marque les collections avec `link: false`. |
| `entries link: false` | `entriesLink=false` | Fait de même pour les entrées. |
| `exclude collections: ma-collection` | `excludeCollections="ma-collection"` | Retire une collection. Séparez plusieurs slugs par des virgules. |
| `exclude entries: ma-collection/mon-entree` | `excludeEntries="ma-collection/mon-entree"` | Retire cette entrée. Un slug sans collection vise toutes ses occurrences. |
| `include drafts: false` | `includeDrafts=false` | Écarte les brouillons de l’aperçu. |
| `include unlisted: true` | `includeUnlisted=true` | Inclut les entrées hors menu. À réserver aux listes qui doivent les montrer. |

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

Dans `_templates/layout/entry.hbs`, placez cette boucle après `{{> blocks}}`. Elle ne s’occupe que des blocs `navigation`.

Avec la liste manuelle ci-dessus, ouvrez **Mon entrée** et vérifiez que **Préparer les pots** mène à `/ma-collection/mon-entree/`.

```hbs
{{#each blocks}}
  {{#if (eq type "navigation")}}
    <nav aria-label="{{content.data.name}}">
      {{> navigation-items items=content.data.items}}
    </nav>
  {{/if}}
{{/each}}
```
