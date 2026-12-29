# Fonctions de mise en page

webette ajoute des fonctions à celles de Handlebars. Consultez [Les données dans un modèle](/fr/reference/template-context/) pour savoir quels objets votre page reçoit.

## Retrouver une valeur

- `eq a b` et `neq a b` comparent strictement deux valeurs. `in value list` vérifie la présence d’une valeur dans un tableau.
- `first list` donne le premier élément. `firstBlockOfType blocks "image"` donne le premier bloc d’image.
- `withCollection` et `withEntry` retrouvent une collection ou une entrée par son nom court, son identifiant ou son adresse. Si plusieurs entrées portent le même nom, préférez l’adresse complète.
- `menu` construit l’arborescence pour la page. Voir [Plans de navigation](/fr/reference/navigation-plans/).

```hbs
{{#withEntry "/posts/welcome/"}}
  <a href="{{route}}">{{displayName this}}</a>
  {{#if @collection}} · {{displayName @collection}}{{/if}}
{{/withEntry}}
```

## Afficher un nom

`displayName` utilise le titre de `name.webt` quand il existe, puis le nom de l’objet. Pour les majuscules et les minuscules, utilisez `upper`, `lower`, `capitalize` ou `titleCase`. La fonction `truncate` coupe le texte au nombre de caractères choisi et ajoute un point. La fonction `match` renvoie le premier groupe capturé par une expression régulière ou le résultat complet.

```hbs
{{displayName entry}}
{{upper site.title}}
{{truncate entry.description 90}}
{{match "Issue 24" "([0-9]+)"}}
```

La fonction `nl2br` convertit les changements de ligne en sauts de ligne HTML. La fonction `safe` insère du HTML brut. Réservez ces deux fonctions au contenu de confiance. Pour conserver les retours à la ligne d’un texte ordinaire tout en protégeant les caractères spéciaux, utilisez des doubles accolades et `white-space: pre-line` en CSS.

## Dates et calculs

La fonction `formatDate` utilise la langue du site, sauf si vous précisez `locale`. La fonction `fromNow` calcule une expression comme « hier » au moment de la génération. Elle ne changera qu’à la prochaine génération.

```hbs
{{formatDate entry.createdAt dateStyle="long"}}
{{formatDate entry.updatedAt locale="fr" timeStyle="short"}}
{{fromNow entry.updatedAt}}
```

Pour deux nombres, utilisez `add`, `subtract`, `multiply` ou `divide`. La fonction `percent` prend une partie, un total et, si vous le souhaitez, un nombre de décimales. Par exemple, `{{percent 1 3 2}}` donne `33.33`.

## Mots-clés

`getCollectionTags collection` et `getSiteTags` réunissent les mots-clés. `collectAllEntries collections` rassemble les entrées. `filterByTag` accepte `tags` et un `mode` qui vaut `"and"` ou `"or"`. `slugifyTag` donne le nom court, `tagRoute` l’adresse. Activez les [pages de mots-clés](/fr/features/tags-and-dates/) avant de créer des liens vers ces pages.

```hbs
{{#each entry.tags}}
  <a href="{{tagRoute this}}">{{this}}</a>
{{/each}}
```

## Images et ressources du modèle

`imageSrc` renvoie l’adresse d’une version de l’image et `image` écrit la balise HTML. Choisissez `figure=true` pour afficher une légende. Les autres options comprennent `alt`, `class`, `title`, `loading`, `sizes` et `figureClass`. La fonction propose au navigateur les différentes tailles disponibles.

```hbs
{{#with (firstBlockOfType blocks "image")}}
  {{image this variant="medium" alt="La jetée à l’aube" figure=true caption="6 h"}}
{{/with}}
```

La fonction `asset` relie un fichier du modèle à sa base publique. `renderLayout` affiche un fragment de mise en page avec les données courantes.

```hbs
<link rel="stylesheet" href="{{asset 'css/style.css'}}">
```
