# Helpers de webette

[Champs et boucles](/fr/reference/handlebars/) · [Données par page](/fr/reference/template-context/) · [Helpers intégrés à Handlebars](https://handlebarsjs.com/guide/builtin-helpers.html)

## Noms et valeurs

| Appel | Résultat |
| --- | --- |
| `{{displayName entry}}` | Titre de `name.webt` ou nom sans numéro |
| `{{displayName}}` | Même règle pour l’objet courant |
| `{{eq a b}}`, `{{neq a b}}` | Égalité et inégalité strictes |
| `{{in "photo" entry.tags}}` | Vrai si le tableau contient `"photo"` |
| `{{#with (first entries)}}{{name}}{{/with}}` | Nom de la première entrée |
| `{{#with (firstBlockOfType blocks "image")}}{{name}}{{/with}}` | Nom de la première image à ce niveau |

## Entrées et collections

| Appel | `this` |
| --- | --- |
| `{{#withEntry "/infos/horaires/"}}…{{/withEntry}}` | Entrée trouvée. `@collection` désigne sa collection |
| `{{#withCollection "infos"}}…{{/withCollection}}` | Collection trouvée |

Les deux helpers acceptent un slug, un identifiant ou une adresse. En cas de doublon, la première correspondance l’emporte. L’adresse complète lève l’ambiguïté. Sans résultat, le bloc reste vide.

```hbs
{{#withEntry "/infos/horaires/"}}
  <a href="{{route}}">{{displayName this}}</a>
  {{#if @collection}} · {{displayName @collection}}{{/if}}
{{/withEntry}}
```

`withEntry` et `withCollection` accèdent aussi aux entrées non listées.

### Liens du menu

`{{#menu}}…{{/menu}}` expose les liens dans `items` et applique les [filtres de visibilité du menu](/fr/reference/navigation-plans/#menu-automatique).

## Texte et HTML

| Appel | Résultat |
| --- | --- |
| `{{upper entry.name}}`, `{{lower entry.name}}` | Majuscules, minuscules |
| `{{capitalize entry.name}}` | Majuscule initiale |
| `{{titleCase entry.name}}` | Majuscule à chaque mot |
| `{{truncate "Introduction" 5}}` | `Intro.` · Point ajouté si le texte dépasse la limite |
| `{{match "N° 24" "([0-9]+)"}}` | `24` · Premier groupe capturé, sinon correspondance entière. Troisième argument facultatif pour les options de l’expression régulière. Aucun résultat donne une chaîne vide |
| `{{safe content.html}}` | HTML brut |
| `{{nl2br content.raw}}` | HTML brut avec `<br>` à chaque saut de ligne |

Réservez `safe` et `nl2br` au HTML de confiance. Pour conserver les retours à la ligne du texte brut, utilisez `{{content.raw}}` avec `white-space: pre-line` en CSS.

## Dates et calculs

```hbs
{{formatDate entry.createdAt dateStyle="long"}}
{{formatDate entry.updatedAt locale="fr" timeStyle="short"}}
{{fromNow entry.updatedAt}}
```

| Argument | Valeurs |
| --- | --- |
| `locale` | Langue du site par défaut |
| `dateStyle` | `short`, `medium` (par défaut), `long`, `full` |
| `timeStyle` | Mêmes valeurs. Heure masquée par défaut |

`fromNow` calcule le temps écoulé à la génération. La mention reste inchangée jusqu’à la génération suivante.

| Calcul | Résultat |
| --- | --- |
| `{{add 5 2}}`, `{{subtract 5 2}}` | `7`, `3` |
| `{{multiply 5 2}}`, `{{divide 5 2}}` | `10`, `2.5` |
| `{{percent 1 3 2}}` | `33.33` · Le dernier nombre fixe les décimales |

Une division par zéro donne une chaîne vide.

## Tags

| Appel | Résultat |
| --- | --- |
| `(getSiteTags)` | Tags du site |
| `(getCollectionTags collection)` | Tags de la collection |
| `{{slugifyTag this}}` | Slug du tag courant |
| `{{tagRoute this}}` | [Adresse de la page du tag](/fr/developers/tags-in-templates/#choisir-la-destination-des-liens) |
| `(collectAllEntries collections)` | Entrées listées des collections et entrées hors collection de `model.rootEntries` |
| `(filterByTag entries tags="photo")` | Entrées qui portent ce tag |

`filterByTag` accepte un tableau ou des tags séparés par des virgules. `mode="or"` demande au moins un tag, `mode="and"` les exige tous. La valeur par défaut est `"or"`.

```hbs
{{#each (filterByTag entries tags="texte,markdown" mode="and")}}
  <a href="{{route}}">{{displayName this}}</a>
{{/each}}
```

Appelez `collectAllEntries` et `getSiteTags` dans le contexte de la page, avant toute boucle. Pendant **Test**, les listes peuvent inclure des brouillons.

## Images et assets

| Appel | Résultat |
| --- | --- |
| `{{image this alt=name}}` | Balise `<img>` |
| `{{imageSrc this variant="medium"}}` | Adresse de la variante `medium` |
| `{{asset 'style.css'}}` | `/assets/style.css` si `templates.assets.publicBase` vaut `"/assets"`, sinon le chemin avec le préfixe configuré |

`image` et `imageSrc` acceptent [`variant`](/fr/reference/media-settings/#choisir-une-variante). Pour un bloc absent ou d’un autre type, ils renvoient une chaîne vide.

```hbs
{{#with (firstBlockOfType blocks "image")}}
  {{image this variant="medium" alt="Des fauteuils jaunes autour d’une table ronde" figure=true caption="Carte postale de 1964."}}
{{/with}}
```

| Options de `image` | Attributs |
| --- | --- |
| `<img>` | `alt`, `class`, `id`, `title`, `decoding`, `sizes`, `data-*` |
| Chargement | `loading="lazy"` (par défaut) ou `loading="eager"` |
| `<figure>` | `figure=true`, `caption`, `figureClass` |

## Document HTML

| Dans le wrapper | Résultat |
| --- | --- |
| `{{renderLayout layoutName}}` | Layout avec le contexte racine |
| `{{> (lookup . "layoutName")}}` | [Partial dynamique](/fr/reference/handlebars/#choisir-le-partial-selon-la-page) |
| `{{renderSocialHead}}` | Balises de partage dans `<head>` si `site.social` est configuré. `injectHead: false` les désactive |

### Description de partage

`og:description` utilise la première valeur disponible.

1. `entry.social.description` puis `collection.social.description`
2. `entry.description` puis `collection.description`
3. Premier bloc de texte si `site.social.excerptFromFirstTextBlock` vaut `true`
4. `site.social.defaultDescription` puis `site.description`

Si `site.social.descriptionTemplate` produit du texte, il remplace la description retenue.
