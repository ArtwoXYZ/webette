# Helpers Handlebars

Un **helper** est une fonction que vous appelez dans un template. `{{displayName entry}}` transmet l’objet `entry` à `displayName` et insère le titre obtenu. Entre parenthèses, un appel peut aussi servir d’argument à un autre helper, comme dans `{{#if (eq type "image")}}`.

Les objets disponibles dépendent du [contexte de la page](/fr/reference/template-context/#contexte-commun). Les helpers de cette page s’ajoutent aux [helpers intégrés de Handlebars](https://handlebarsjs.com/guide/builtin-helpers.html).

## Noms et valeurs

| Appel | Résultat |
| --- | --- |
| `displayName entry` | Titre de [`name.webt`](/fr/features/names-and-descriptions/#changer-le-titre) ou à défaut `name`. Sans argument, utilise l’objet courant. |
| `eq a b`, `neq a b` | Égalité stricte ou inégalité stricte. |
| `in "semis" entry.tags` | Vrai si le tableau contient `"semis"`. |
| `first entries` | Premier élément du tableau. |
| `firstBlockOfType blocks "image"` | Premier bloc de ce type au niveau donné. |

## Entrées et collections

`withEntry` et `withCollection` recherchent une cible par slug, identifiant ou adresse. À l’intérieur du bloc, `this` désigne le résultat. Si deux entrées ont le même slug, donnez l’adresse complète. Si la recherche échoue, le bloc reste vide.

Sur l’accueil de [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), ce code produit un lien « Mon entrée » suivi de « · Ma collection ». Dans `withEntry`, `@collection` désigne la collection de l’entrée trouvée.

```hbs
{{#withEntry "/ma-collection/mon-entree/"}}
  <a href="{{route}}">{{displayName this}}</a>
  {{#if @collection}} · {{displayName @collection}}{{/if}}
{{/withEntry}}
```

Pour construire plusieurs niveaux de liens, consultez [`menu` et ses options](/fr/reference/navigation-plans/#menu-automatique).

## Texte et HTML

- `upper` et `lower` changent la casse de toute la chaîne. `capitalize` met la première lettre en majuscule, `titleCase` applique la transformation mot par mot.
- `{{truncate entry.description 90}}` garde au maximum 90 caractères et ajoute un point en cas de coupure.
- `{{match "Entrée 24" "([0-9]+)"}}` renvoie `24`. Le troisième argument reçoit les flags de la regex. Le helper renvoie le premier groupe capturé, sinon la correspondance entière, ou une chaîne vide en cas d’échec.
- `safe` insère du HTML brut. `nl2br` remplace les retours à la ligne par `<br>` et laisse passer le reste du HTML. Réservez ces deux helpers aux contenus de confiance. Pour préserver les retours à la ligne d’un texte ordinaire, combinez `{{content.raw}}` et `white-space: pre-line` en CSS.

## Dates et calculs

`formatDate` utilise la langue du site, sauf si vous passez `locale`. `dateStyle` et `timeStyle` acceptent `short`, `medium`, `long` ou `full`. `fromNow` calcule une durée relative au moment du build. Un « hier » restera donc « hier » jusqu’au prochain build.

```hbs
{{formatDate entry.createdAt dateStyle="long"}}
{{formatDate entry.updatedAt locale="fr" timeStyle="short"}}
{{fromNow entry.updatedAt}}
```

`add`, `subtract`, `multiply` et `divide` prennent deux nombres. `{{percent 1 3 2}}` donne `33.33`. Le troisième argument fixe le nombre de décimales. Une division par zéro donne une chaîne vide.

## Tags

Dans `layout/index.hbs`, à l’intérieur de `{{#if collection}}`, cette boucle sélectionne les entrées qui portent **les deux** tags.

```hbs
{{#each (filterByTag entries tags="semis,cuisine" mode="and")}}
  <a href="{{route}}">{{displayName this}}</a>
{{/each}}
```

`filterByTag` accepte un tableau ou une liste de tags séparés par des virgules. Avec `mode="or"`, valeur par défaut, un seul tag suffit. Pour filtrer tout le site, passez `(collectAllEntries collections)` à la place de `entries`.

`getSiteTags` et `getCollectionTags collection` donnent les listes de tags. `slugifyTag` renvoie le slug, `tagRoute` l’adresse. [Activez les pages de tags](/fr/features/tags-and-dates/#creer-les-pages-de-tags) avant de les lier.

## Images et assets

`imageSrc` renvoie une URL et `image` produit la balise HTML. Donnez `variant="medium"` aux deux pour demander cette [variante](/fr/reference/media-settings/#choisir-une-variante). Ici, `with` n’affiche rien si la page ne contient aucune photo.

```hbs
{{#with (firstBlockOfType blocks "image")}}
  {{image this variant="medium" alt="Trois pots près de la fenêtre" figure=true caption="Le jour des semis"}}
{{/with}}
```

`image` accepte `alt`, `class`, `id`, `title`, `loading`, `decoding`, `sizes` et les attributs `data-*`. Avec `figure=true`, `caption` fournit la légende et `figureClass` la classe du conteneur.

`{{asset 'style.css'}}` donne `/assets/style.css` avec la [configuration du cours](/fr/reference/site-configuration/#templates-et-assets). Sans base publique, le helper conserve la chaîne reçue.

## Document HTML

`{{renderLayout layoutName}}` rend un partial avec le contexte racine. Le [wrapper du cours](/fr/reference/template-context/#wrapper) utilise la syntaxe dynamique de Handlebars pour ce même emplacement.

Dans `<head>`, `{{renderSocialHead}}` fournit les balises de partage Open Graph et Twitter si `site.social` est configuré. Par exemple, ajoutez `social: { defaultDescription: "Mes semis au fil des saisons" }` **dans** `site`. Avec `injectHead: false`, le helper ne produit rien.
