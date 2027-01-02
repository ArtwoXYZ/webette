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
| `in "texte" entry.tags` | Vrai si le tableau contient `"texte"`. |
| `first entries` | Premier élément du tableau. |
| `firstBlockOfType blocks "image"` | Premier bloc de ce type au niveau donné. |

## Entrées et collections

`withEntry` et `withCollection` recherchent une cible par slug, identifiant ou adresse. À l’intérieur du bloc, `this` désigne le résultat.

Ces helpers cherchent dans le modèle complet. Ils retrouvent donc aussi une entrée ou une collection [non listée](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse). Deux collections peuvent contenir une entrée de même slug. Dans ce cas, `withEntry` retient la première correspondance. Donnez l’adresse complète pour lever l’ambiguïté.

Si la recherche échoue, le bloc reste vide.

Dans **Mon site**, ce code affiche le lien **Mon entrée** suivi de « · Ma collection ». Dans `withEntry`, `@collection` désigne la collection de l’entrée trouvée.

```hbs
{{#withEntry "/ma-collection/mon-entree/"}}
  <a href="{{route}}">{{displayName this}}</a>
  {{#if @collection}} · {{displayName @collection}}{{/if}}
{{/withEntry}}
```

Si vous placez `unlisted.webt` dans **Ma collection**, le menu automatique écarte la collection et ses entrées. Le lien créé par `withEntry` ci-dessus reste visible. Pour tenir compte de ce réglage dans une liste créée par un plugin, [vérifiez la visibilité des entrées et des collections](/fr/reference/write-a-plugin/#filtrer-des-entrees-avec-ctx-tags).

Pour construire plusieurs niveaux de liens, consultez [`menu` et ses options](/fr/reference/navigation-plans/#menu-automatique).

## Texte et HTML

- `upper` et `lower` changent la casse de toute la chaîne. `capitalize` met la première lettre en majuscule, `titleCase` applique la transformation mot par mot.
- `{{truncate entry.description 90}}` garde les 90 premiers caractères d’une description plus longue, puis ajoute un point. Le point vient **en plus**. Par exemple, `{{truncate "Introduction" 5}}` donne `Intro.`. Un texte qui tient dans la limite reste intact.
- `{{match "Entrée 24" "([0-9]+)"}}` renvoie `24`. Le troisième argument permet de préciser les options de l’expression régulière. Le helper renvoie le premier groupe capturé, sinon la correspondance entière, ou une chaîne vide en cas d’échec.
- `safe` insère du HTML brut. `nl2br` remplace les retours à la ligne par `<br>` et laisse passer le reste du HTML. Réservez ces deux helpers aux contenus de confiance. Pour préserver les retours à la ligne d’un texte ordinaire, combinez `{{content.raw}}` et `white-space: pre-line` en CSS.

## Dates et calculs

`formatDate` utilise la langue du site, sauf si vous passez `locale`. `dateStyle` et `timeStyle` acceptent `short`, `medium`, `long` ou `full`.

`fromNow` calcule le temps écoulé au moment où webette génère la page. Si la page indique « hier », elle gardera cette mention jusqu’à la prochaine génération.

```hbs
{{formatDate entry.createdAt dateStyle="long"}}
{{formatDate entry.updatedAt locale="fr" timeStyle="short"}}
{{fromNow entry.updatedAt}}
```

`add`, `subtract`, `multiply` et `divide` prennent deux nombres. `{{percent 1 3 2}}` donne `33.33`. Le troisième argument fixe le nombre de décimales. Une division par zéro donne une chaîne vide.

## Tags

Dans `layout/index.hbs`, à l’intérieur de `{{#if collection}}`, cette boucle sélectionne les entrées qui portent **les deux** tags `texte` et `markdown`.

```hbs
{{#each (filterByTag entries tags="texte,markdown" mode="and")}}
  <a href="{{route}}">{{displayName this}}</a>
{{/each}}
```

`filterByTag` accepte un tableau ou une liste de tags séparés par des virgules. Avec `mode="or"`, valeur par défaut, un seul tag suffit.

Pour filtrer à l’échelle du site, appelez `(collectAllEntries collections)` **dans le contexte de la page**, à la place de `entries`. Le helper rassemble les entrées des collections données et ajoute les entrées hors collection à partir de `model.rootEntries`. Il écarte les entrées et les collections non listées.

À l’intérieur d’une boucle, `this` change. Préparez cette liste avant d’entrer dans la boucle pour garder l’accès au modèle. Pendant **Test**, la liste peut inclure des brouillons.

`getSiteTags` et `getCollectionTags collection` donnent les listes de tags. `slugifyTag` renvoie le slug, `tagRoute` l’adresse. [Activez les pages de tags](/fr/developers/tags-in-templates/#creer-les-pages-de-tags) avant de les lier.

Si `tags.pages.collectionTag` vaut `false`, `{{tagRoute this}}` donne une adresse globale comme `/tag/texte/`. Donner explicitement une collection à `tagRoute` demande une adresse locale même si la page manque. [Choisir la destination des liens](/fr/developers/tags-in-templates/#choisir-la-destination-des-liens).

## Images et assets

`imageSrc` renvoie une URL et `image` produit la balise HTML. Donnez `variant="medium"` aux deux pour demander cette [variante](/fr/reference/media-settings/#choisir-une-variante). Ici, `with` n’affiche rien si la page ne contient aucune photo.

```hbs
{{#with (firstBlockOfType blocks "image")}}
  {{image this variant="medium" alt="Des fauteuils jaunes autour d’une table ronde" figure=true caption="Carte postale de 1964."}}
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
"site": {
  "title": "Mon site",
  "lang": "fr",
  "social": {
    "defaultDescription": "Mon premier site avec webette",
    "injectHead": true
  }
},
```

### Quelle description sera partagée ?

Avec cet exemple, webette retient la première valeur disponible dans cet ordre.

1. Le contenu de `description.webt` dans l’entrée.
2. La description de sa collection.
3. `site.social.defaultDescription`, ici « Mon premier site avec webette ».
4. `site.description`.

Pour proposer un extrait du premier bloc de texte avant la valeur par défaut, ajoutez `"excerptFromFirstTextBlock": true` à `site.social`. Si le modèle fournit une description dédiée au partage (`entry.social.description` ou, à défaut, `collection.social.description`), elle passe avant la description de l’entrée. Un `site.social.descriptionTemplate` qui produit du texte remplace le résultat final.

Pour vérifier votre choix, cherchez `og:description` dans le HTML généré.

Pour couper ces balises sans supprimer vos réglages, mettez `site.social.injectHead` à `false`. L’appel à `{{renderSocialHead}}` ne produira plus de HTML.
