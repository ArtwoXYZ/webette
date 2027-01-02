# Lire un template Handlebars

**Handlebars** est le langage qui vous permet d’utiliser les données de votre site dans vos [templates](/fr/reference/glossary/#template). Avec quelques expressions entre accolades, vous pouvez afficher un titre, répéter un lien pour chaque entrée ou insérer un autre template.

webette lit vos dossiers, prépare [les données de chaque page](/fr/reference/template-context/#contexte-commun) et choisit le [layout](/fr/reference/glossary/#layout). Il ajoute aussi à Handlebars des fonctions appelées [helpers](/fr/reference/template-helpers/#noms-et-valeurs), comme `displayName` et `eq`.

## `{{ }}` Lire une valeur

Dans `webette.config.ts`, `site.title` vaut `"Mon site"`. Dans le [wrapper](/fr/reference/glossary/#wrapper), cette ligne sert de lien vers l’accueil.

```hbs
<a href="/">{{site.title}}</a>
```

Le résultat est `<a href="/">Mon site</a>`. Le nom `site` vient de webette. Le point et les doubles accolades font partie de la [syntaxe de Handlebars](https://handlebarsjs.com/guide/expressions.html#path-expressions).

## Appeler un helper

Comparez les deux expressions sur la page de **Mon entrée**.

| Expression | Résultat |
| --- | --- |
| `{{entry.name}}` | Le nom tiré du dossier, **Mon entrée** |
| `{{displayName entry}}` | Le titre choisi dans `name.webt` ou, à défaut, **Mon entrée** |

Dans la seconde ligne, `displayName` est un [helper](/fr/reference/glossary/#helper), une fonction que webette ajoute à Handlebars. Il reçoit l’objet `entry` en argument.

Dans le dossier `Ma collection/01 Mon entrée`, [créez `name.webt`](/fr/features/names-and-descriptions/#changer-le-titre) et écrivez-y `Mettre du texte en gras`. La première expression donne toujours **Mon entrée**. La seconde donne maintenant **Mettre du texte en gras**. Retirez le fichier que vous venez de créer pour retrouver le titre d’origine.

## `{{# }}` `{{/ }}` Parcourir une liste

Sur l’index de **Ma collection**, webette fournit les entrées dans `entries`. Handlebars fournit la boucle [`each`](https://handlebarsjs.com/guide/builtin-helpers.html#each).

`{{#each entries}}` ouvre la boucle et `{{/each}}` la ferme. On retrouve `each` après les deux signes `#` et `/`. Seule l’ouverture indique la liste à parcourir.

```hbs
{{#each entries}}
  <a href="{{route}}">{{displayName this}}</a>
{{/each}}
```

À chaque tour, Handlebars change de [contexte](/fr/reference/glossary/#contexte). Dans la boucle, `this` désigne une entrée et `route` se lit comme `this.route`.

Pour le dossier `01 Mon entrée` dans `Ma collection`, la boucle produit `<a href="/ma-collection/mon-entree/">Mon entrée</a>`.

[Ajoutez une deuxième entrée](/fr/cookbook/write-a-first-post/#creer-une-deuxieme-entree) et la même boucle produira deux liens.

Pour afficher le titre du site dans la boucle, utilisez `{{@root.site.title}}`. `@root` retrouve le contexte initial de la page.

## Choisir entre deux cas

Les signes `#` et `/` encadrent aussi les conditions. Le layout des index doit afficher deux titres différents selon la page.

`{{#if collection}}` vérifie si webette lui a transmis une collection. La ligne `{{else}}` sépare les deux cas. `{{/if}}` ferme la condition.

```hbs
{{#if collection}}
  {{displayName collection}}
{{else}}
  {{site.title}}
{{/if}}
```

Sur `/ma-collection/`, la première branche affiche **Ma collection**. À l’accueil, Handlebars passe à `{{else}}` et affiche **Mon site**.

[`if`](https://handlebarsjs.com/guide/builtin-helpers.html#if) affiche la première branche si le test réussit. [`unless`](https://handlebarsjs.com/guide/builtin-helpers.html#unless) inverse le test.

## `( )` Passer le résultat à un autre helper

Dans l’onglet du navigateur, on veut afficher le titre de l’entrée avant le nom du site, sauf à l’accueil.

La première ligne combine deux signes. Le `#` ouvre la condition `unless`. Les parenthèses indiquent quel calcul effectuer avant de tester cette condition.

```hbs
{{#unless (eq entry.route "/")}}
  {{displayName entry}} ·
{{/unless}}
{{site.title}}
```

Lisez d’abord `(eq entry.route "/")`. Le helper `eq` de webette compare l’adresse de la page à `/`. Les parenthèses font de cet appel une [sous-expression Handlebars](https://handlebarsjs.com/guide/expressions.html#subexpressions).

Le résultat de la comparaison sert d’argument à `unless`.

- Sur la page de **Mon entrée**, `eq` renvoie `false`. L’onglet affiche **Mon entrée · Mon site**.
- À l’accueil, `eq` renvoie `true`. Handlebars saute le bloc `unless`. Il reste **Mon site**.

Le wrapper peut lire `entry.route` même sur un index sans bloc ou une page d’erreur. Le moteur lui donne alors [un nom et une adresse](/fr/reference/template-context/#pages-d-erreur).

## `{{> }}` Insérer un partial

Un [partial](/fr/reference/glossary/#partial) est un template qu’on insère dans un autre.

Si vous [créez le fichier `partial/blocks.hbs`](/fr/developers/templates/#creer-un-partial) dans le dossier des templates, webette l’enregistre sous le nom `blocks`. Écrivez `{{> blocks}}` pour l’insérer.

Le signe `>` change la lecture du nom. `{{> blocks}}` appelle le template. `{{#each blocks}}` parcourt la liste des blocs.

### `{{> ( )}}` Choisir le partial selon la page

webette enregistre aussi les layouts comme des partials. Dans le wrapper, `layoutName` donne le nom de celui qu’il a choisi pour la page.

```hbs
<main>{{> (lookup . "layoutName")}}</main>
```

1. `.` désigne le contexte actuel. Le helper [`lookup`](https://handlebarsjs.com/guide/builtin-helpers.html#lookup) y lit le champ `layoutName`.
2. Sur la page de l’entrée, les parenthèses renvoient le résultat de cet appel, `"entry"`.
3. Handlebars insère alors `{{> entry}}`, soit le contenu de `layout/entry.hbs` une fois rendu.

Si vous [choisissez un autre layout](/fr/reference/template-context/#choix-du-layout), le même wrapper l’insère grâce au nom fourni par webette. Handlebars appelle cette technique un [partial dynamique](https://handlebarsjs.com/guide/partials.html#dynamic-partials).

## `{{{ }}}` Insérer du HTML

Dans `01 Texte.md`, webette transforme `**en gras**` en `<strong class="webt-md">en gras</strong>`. Le bloc contient ce HTML dans `content.html`. Le nombre d’accolades change ce que vous voyez dans la page.

| Dans la boucle sur les blocs | Dans le navigateur |
| --- | --- |
| `{{content.html}}` | `<strong class="webt-md">en gras</strong>`, balises comprises |
| `{{{content.html}}}` | **en gras** |

Avec deux accolades, Handlebars [échappe le HTML](https://handlebarsjs.com/guide/expressions.html#html-escaping) pour l’afficher comme du texte. Avec trois, il l’insère tel quel. C’est aussi le rôle de `{{{liveReloadScript}}}` dans l’aperçu.

> [!WARNING]
> Des balises peuvent exécuter du code dans le navigateur. Gardez les doubles accolades pour les noms et les descriptions. Utilisez les triples seulement pour du HTML dont vous maîtrisez la provenance.

## Pour aller plus loin

- [Le contexte des templates](/fr/reference/template-context/#contexte-commun) indique où trouver `entry`, `entries` et `blocks`.
- [Les helpers de webette](/fr/reference/template-helpers/#noms-et-valeurs) permettent notamment de choisir un titre, de créer une balise d’image et de formater une date.
- Le [guide officiel de Handlebars](https://handlebarsjs.com/guide/) présente le langage et ses [helpers intégrés](https://handlebarsjs.com/guide/builtin-helpers.html) en anglais.
