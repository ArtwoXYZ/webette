# Plans de navigation

Ajoutez `navigation.webt` à une entrée. Chaque ligne qui commence par un tiret ajoute un élément. Deux espaces de plus en début de ligne créent un niveau supplémentaire. Un titre peut regrouper des liens sans mener lui-même à une page.

```text
name: Sur la jetée
- title: Correspondance
  - collection: Lettres
    - entry: Au petit jour
    - title: Dernière lettre, entry: Le retour
```

## Éléments de la liste

- Utilisez `title` pour préciser le texte à afficher. Ajoutez `collection` pour viser une collection ou `entry` pour viser une entrée. Vous pouvez donner le nom ou le nom court.
- Commencez à la marge puis décalez chaque niveau de deux espaces. Une entrée placée sous une collection hérite de la collection la plus proche. Dans les données, `children` réunit les éléments du niveau suivant.
- L’ordre de lecture suit l’ordre des lignes.

## Options en tête du fichier

Vous pouvez nommer le menu avec `name:`. La première valeur non vide devient `content.data.name`. Pour obtenir le menu automatique du site, laissez le fichier vide ou indiquez seulement son nom.

Pour régler la liste automatique, placez ces lignes avant les éléments de la liste.

- `mode: collection` limite le menu à une seule collection et à ses entrées.
- `collection: current` choisit la collection qui contient le fichier. Remplacez `current` par un nom ou un nom court pour en choisir une autre.
- `hide collections: true` masque les collections et remonte les entrées d’un niveau.
- `hide entries: true` masque les entrées.
- `collections link: false` retire les liens des collections et `entries link: false` ceux des entrées. Le modèle reçoit alors `link: false` pour afficher un simple intitulé.

Pour inverser l’une de ces options, échangez `true` et `false`. Avec `mode: collection` et sans liste écrite à la main, webette remplit le menu avec la collection choisie et ses entrées.

## Afficher le plan

Dans le modèle de mise en page, ajoutez cette boucle à l’endroit où vous souhaitez afficher les blocs de navigation.

```hbs
{{#each blocks}}
  {{#if (eq type "navigation")}}
    <nav aria-label="{{content.data.name}}">
      {{> navigation-items items=content.data.items}}
    </nav>
  {{/if}}
{{/each}}
```

Enregistrez le fragment suivant dans `_templates/partial/navigation-items.hbs`. Il utilise le titre de l’élément s’il existe, sinon le nom affiché de l’entrée ou de la collection. Le fragment se rappelle lui-même pour chaque niveau.

```hbs
<ul>
  {{#each items}}
    <li>
      {{#if route}}{{#unless (eq link false)}}<a href="{{route}}">{{/unless}}{{/if}}
      {{#if title}}{{title}}{{else if entry}}{{displayName entry}}{{else}}{{displayName collection}}{{/if}}
      {{#if route}}{{#unless (eq link false)}}</a>{{/unless}}{{/if}}
      {{#if children}}{{> navigation-items items=children}}{{/if}}
    </li>
  {{/each}}
</ul>
```

## Générer un menu

Supposons que vous ayez une page `01 À propos` et une collection `02 Notes`. Renommez-les `02 À propos` et `01 Notes` pour faire passer la collection en tête. La même règle vaut à l’intérieur d’une collection. Les menus automatiques classent ensemble les dossiers numérotés d’un même niveau si le tri se fait par nom et dans le même sens. Avec un tri par date, des directions différentes ou sans aucun numéro, les pages précèdent les collections. Un plan écrit à la main garde toujours son propre ordre.

Dans un modèle, appelez la fonction `menu` avec le même fragment. Le champ `isCurrent` désigne la page ouverte et `isActive` la branche dont elle fait partie.

```hbs
{{#menu hideEntries=true}}
  {{> navigation-items items=items}}
{{/menu}}
```

Utilisez `hideCollections`, `hideEntries`, `collectionsLink` et `entriesLink` pour choisir les éléments et les liens. Les champs `excludeCollections` et `excludeEntries` filtrent les listes. Laissez `includeUnlisted` désactivé pour le menu public.
