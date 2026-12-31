# Helpers de webette

Un [helper](/fr/reference/glossary/#helper) est une fonction que vous appelez dans un [template](/fr/reference/glossary/#template). webette en fournit pour afficher un titre, choisir une image ou formater une date.

Dans `{{displayName entry}}`, `displayName` est le nom du helper et `entry` son argument. La valeur renvoyée prend la place de l’expression dans le HTML.

## Helpers Handlebars

Dans `{{#if (eq type "image")}}`, deux helpers travaillent ensemble.

- `eq` vient de webette. Il compare le champ `type` du bloc à `"image"` et renvoie `true` ou `false`.
- `if` vient de Handlebars. Il reçoit cette réponse grâce aux [parenthèses](/fr/reference/handlebars/#passer-le-resultat-a-un-autre-helper) et affiche la suite si la réponse est `true`.

Le [guide de Handlebars](https://handlebarsjs.com/guide/builtin-helpers.html) décrit les helpers intégrés, dont `each`, `if`, `unless` et `lookup`. Les tableaux qui suivent présentent ceux de webette.

## Noms et valeurs

Les arguments disponibles dépendent du [contexte de la page](/fr/reference/template-context/#contexte-commun).

| Appel | Résultat |
| --- | --- |
| `displayName entry` | Titre de [`name.webt`](/fr/features/names-and-descriptions/#changer-le-titre) ou à défaut `name`. Sans argument, utilise l’objet courant. |
| `eq a b`, `neq a b` | Égalité stricte ou inégalité stricte. |
| `in "semis" entry.tags` | Vrai si le tableau contient `"semis"`. |
| `first entries` | Premier élément du tableau. |
| `firstBlockOfType blocks "image"` | Premier bloc de ce type au niveau donné. |

## Entrées et collections

`withEntry` et `withCollection` recherchent une cible par slug, identifiant ou adresse. À l’intérieur du bloc, `this` désigne le résultat.

Si deux entrées ont le même slug, donnez l’adresse complète. Si la recherche échoue, le bloc reste vide.

Si le dossier `Ma collection` contient `01 Mon entrée`, ce code affiche un lien « Mon entrée » suivi de « · Ma collection ». Dans `withEntry`, `@collection` désigne la collection de l’entrée trouvée.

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

`formatDate` utilise la langue du site, sauf si vous passez `locale`. `dateStyle` et `timeStyle` acceptent `short`, `medium`, `long` ou `full`.

`fromNow` calcule une durée relative au moment du build. Un « hier » restera donc « hier » jusqu’au prochain build.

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

`filterByTag` accepte un tableau ou une liste de tags séparés par des virgules. Avec `mode="or"`, valeur par défaut, un seul tag suffit.

Pour filtrer à l’échelle du site, appelez `(collectAllEntries collections)` **dans le contexte de la page**, à la place de `entries`. Le helper rassemble les entrées des collections données et ajoute celles qui sont à la racine via `model.rootEntries`. Il écarte les entrées et les collections non listées.

À l’intérieur d’une boucle, `this` change. Préparez cette liste avant d’entrer dans la boucle pour garder l’accès au modèle. Pendant **Test**, la liste peut inclure des brouillons.

`getSiteTags` et `getCollectionTags collection` donnent les listes de tags. `slugifyTag` renvoie le slug, `tagRoute` l’adresse. [Activez les pages de tags](/fr/developers/tags-in-templates/#creer-les-pages-de-tags) avant de les lier.

Si `tags.pages.collectionTag` vaut `false`, `{{tagRoute this}}` donne une adresse globale comme `/tag/semis/`. Donner explicitement une collection à `tagRoute` demande une adresse locale même si la page manque. [Choisir la destination des liens](/fr/developers/tags-in-templates/#choisir-la-destination-des-liens).

## Images et assets

`imageSrc` renvoie une URL et `image` produit la balise HTML. Donnez `variant="medium"` aux deux pour demander cette [variante](/fr/reference/media-settings/#choisir-une-variante). Ici, `with` n’affiche rien si la page ne contient aucune photo.

```hbs
{{#with (firstBlockOfType blocks "image")}}
  {{image this variant="medium" alt="Trois pots près de la fenêtre" figure=true caption="Le jour des semis"}}
{{/with}}
```

`image` accepte `alt`, `class`, `id`, `title`, `loading`, `decoding`, `sizes` et les attributs `data-*`. Avec `figure=true`, `caption` fournit la légende et `figureClass` la classe du conteneur.

Pour une image visible dès l’ouverture, `{{image this alt=name loading="eager"}}` demande un chargement immédiat. Sans cette option, le helper utilise `lazy`. Si le bloc est absent ou de type `audio`, `image` et `imageSrc` renvoient tous deux une chaîne vide.

`{{asset 'style.css'}}` donne `/assets/style.css` quand [`templates.assets.publicBase`](/fr/reference/site-configuration/#templates-et-assets) vaut `"/assets"`. Sans base publique, le helper renvoie `style.css`.

## Document HTML

`{{renderLayout layoutName}}` rend un [partial](/fr/reference/glossary/#partial) avec le contexte racine. Dans un [wrapper](/fr/reference/template-context/#wrapper), on peut aussi choisir le partial de façon dynamique avec `{{> (lookup . "layoutName")}}`.

Dans `<head>`, `{{renderSocialHead}}` fournit les balises de partage Open Graph et Twitter si `site.social` est configuré.

Dans `webette.config.ts`, complétez le champ `site`. Le helper reprend cette description par défaut lorsqu’il n’en trouve pas de plus précise.

```ts
site: {
  title: "Mon site",
  lang: "fr",
  social: {
    defaultDescription: "Mes semis au fil des saisons",
    injectHead: true
  }
},
```

Pour couper ces balises sans supprimer vos réglages, mettez `site.social.injectHead` à `false`. L’appel à `{{renderSocialHead}}` ne produira plus de HTML.
