## Une entrée et deux index

Avec une seule entrée, vous allez obtenir trois [pages](/fr/reference/glossary/#page). webette crée automatiquement deux [index](/fr/reference/glossary/#index). Vos templates indiquent ce qui s’affiche sur chaque page.

1. L’**index du site** est la page d’accueil. Vous y verrez un message de bienvenue et un lien vers **Ma collection**.
2. L’**index de la collection** affiche la liste des entrées. Pour le moment, elle ne contient qu’un lien, **Mon entrée**.
3. La **page de l’entrée** affiche son titre et le texte de `01 Texte.md`.

Un index peut avoir ses propres blocs. Le nom de dossier `index` est réservé à cet usage. À côté de `Ma collection`, ce dossier fournit les blocs de l’accueil. Dans `Ma collection`, il fournit les blocs de l’index de cette collection.

Pour suivre la leçon, il suffit de connaître les bases du HTML et de savoir ouvrir un terminal. Les mots soulignés en pointillé renvoient au [lexique](/fr/reference/glossary/).

## Installer le moteur

Installez [Git](https://git-scm.com/install/) et [Bun](https://bun.sh/docs/installation). Ouvrez un terminal dans un dossier de travail vide et exécutez ces commandes dans l’ordre.

```sh
git clone https://tangled.org/artwo.xyz/webette
cd webette
bun install --frozen-lockfile
bun run packages/engine/src/cli.ts --version
```

La dernière commande affiche la version du [moteur](/fr/reference/glossary/#moteur). Si vous avez déjà un clone à jour, ouvrez le terminal dans `webette` et reprenez à `bun install`.

Gardez le terminal ouvert dans `webette` pour la suite du parcours. Sur votre ordinateur, créez un dossier vide nommé `mon-site` à côté de `webette`. Depuis le terminal, le chemin du site est donc `../mon-site`.

Si vous avez déjà suivi le parcours sans code, gardez votre première copie de `mon-site` à part.

```text
atelier/
├── webette/     ← terminal ici
└── mon-site/    ← vos fichiers ici
```

## Créer les deux blocs de texte

Tous les chemins en gras partent du dossier `mon-site`. Créez les dossiers indiqués, puis enregistrez chaque fichier en UTF-8. Commencez par le bloc de texte de l’accueil.

**`index/01 Accueil.md`**

```md
Bienvenue sur mon site.
```

Créez maintenant `Ma collection` à côté de `index`. Dans `Ma collection`, créez le dossier `01 Mon entrée` et ajoutez-y ce fichier.

**`Ma collection/01 Mon entrée/01 Texte.md`**

```md
Pour modifier ce texte, ouvrez le fichier 01 Texte.md.

## Mon intertitre

Pour écrire **en gras**, ajoutez deux astérisques de chaque côté du texte.
```

Les deux paragraphes et l’intertitre forment un seul **bloc**. En [Markdown](/fr/features/augmented-markdown/#ecrire-du-texte), `##` introduit un titre de deuxième niveau. Le template affichera le titre principal de la page à partir du nom de l’entrée.

## Indiquer où trouver les templates

Un [template](/fr/reference/glossary/#template) décrit comment afficher les données du site en HTML. Le fichier qui organise le contenu d’un type de page s’appelle un [layout](/fr/reference/glossary/#layout).

Dans `webette.config.ts`, `templates.root` désigne le dossier des templates. Les chemins de `templates.default` partent de ce dossier.

Ici, `"layout": "layout/entry.hbs"` indique à webette d’utiliser `_templates/layout/entry.hbs` pour les entrées. Vous choisissez le nom du fichier. Si vous l’appelez `entree.hbs`, modifiez aussi le chemin en `"layout": "layout/entree.hbs"`. Pour suivre le cours, gardez les noms ci-dessous.

**`webette.config.ts`**

```ts
export default {
  "site": {
    "title": "Mon site",
    "lang": "fr"
  },
  "templates": {
    "root": "_templates",
    "assets": {
      "dir": "assets",
      "publicBase": "/assets"
    },
    "default": {
      "wrapper": "wrapper/wrapper.hbs",
      "layout": "layout/entry.hbs",
      "index": "layout/index.hbs",
      "notFound": "layout/not-found.hbs",
      "accessForbidden": "layout/access-forbidden.hbs"
    }
  },
  "tags": {
    "generatePages": false
  }
};
```

## Lire une ligne de Handlebars

Dans la configuration, vous avez donné le titre **Mon site** à votre site web. Pour le faire apparaître sur toutes les pages, vous pouvez le lire directement dans le template.

Un fichier `.hbs` contient du HTML et des expressions [Handlebars](/fr/reference/handlebars/). Quand webette génère la page, Handlebars remplace chaque expression entre doubles accolades par sa valeur.

| Dans le template | Dans la page HTML |
| --- | --- |
| `<a href="/">{{site.title}}</a>` | `<a href="/">Mon site</a>` |

Dans `site.title`, le point indique que vous lisez le champ `title` de `site`. De la même façon, `site.lang` donne `fr`.

Les accolades et le point font partie du langage Handlebars. C’est webette qui lui fournit [les données de la page](/fr/reference/template-context/#contexte-commun), son [contexte](/fr/reference/glossary/#contexte).

> [!NOTE]
> Handlebars est déjà intégré à webette. Pour approfondir, consultez le [guide officiel de Handlebars](https://handlebarsjs.com/guide/) en anglais.

## Afficher les index et l’entrée

### Afficher le titre et les blocs d’une entrée

Commençons par la page de **Mon entrée**. Son layout reçoit l’entrée dans `entry` et la liste de ses blocs dans `blocks`.

`{{displayName entry}}` appelle une fonction de webette, un [helper](/fr/reference/glossary/#helper). L’espace sépare son nom, `displayName`, de son argument, `entry`. Ici, le résultat est **Mon entrée**.

Pour afficher les blocs, ouvrez une [boucle](/fr/reference/handlebars/#parcourir-une-liste) avec `{{#each blocks}}` et fermez-la avec `{{/each}}`. Handlebars répète ce qu’il y a entre les deux une fois par bloc.

Dans la boucle, `content.html` contient le HTML du bloc Markdown. Les trois accolades de `{{{content.html}}}` indiquent à Handlebars de conserver les balises.

**`_templates/layout/entry.hbs`**

```hbs
<h1>{{displayName entry}}</h1>
{{#each blocks}}
  {{{content.html}}}
{{/each}}
```

Dans `01 Texte.md`, webette transforme `**en gras**` en `<strong class="webt-md">en gras</strong>`. Vous verrez donc les deux mots **en gras** dans votre navigateur.

Avec deux accolades, on lirait les balises à l’écran. Gardez les doubles accolades pour du texte et [réservez les triples au HTML de confiance](/fr/reference/handlebars/#inserer-du-html).

### Créer un lien par entrée

Lisez `{{#each entries}}` comme « pour chaque entrée de la collection ».

Voici la boucle qui affichera les liens dans `index.hbs`. Vous la retrouverez dans le fichier complet à l’étape suivante.

```hbs
{{#each entries}}
  <li><a href="{{route}}">{{displayName this}}</a></li>
{{/each}}
```

À chaque tour, `this` désigne l’entrée en cours. `{{route}}` donne son adresse et `{{displayName this}}` son titre.

Pour notre unique entrée, la boucle produit une seule ligne de HTML.

```html
<li><a href="/ma-collection/mon-entree/">Mon entrée</a></li>
```

Pour afficher aussi le titre du site à cet endroit, vous pouvez [retrouver les données de la page depuis la boucle](/fr/reference/template-context/#lire-les-donnees-dans-une-boucle).

### Distinguer les deux index

Le même fichier sert à l’accueil et à la liste des entrées. Le [helper `if` de Handlebars](/fr/reference/handlebars/#choisir-entre-deux-cas) permet de choisir ce qu’on affiche.

- `{{#if collection}}` ouvre le cas où une collection est en cours de lecture. On affiche son titre et ses entrées.
- `{{else}}` introduit l’autre cas, l’accueil. On affiche le titre du site et la liste des collections.
- `{{/if}}` ferme la condition.

La boucle sur `blocks` affiche le texte de bienvenue à l’accueil. Pour l’instant, l’index de **Ma collection** n’a aucun bloc.

**`_templates/layout/index.hbs`**

```hbs
<h1>
  {{#if collection}}
    {{displayName collection}}
  {{else}}
    {{site.title}}
  {{/if}}
</h1>
{{#each blocks}}
  {{{content.html}}}
{{/each}}
<ul>
  {{#if collection}}
    {{#each entries}}
      <li><a href="{{route}}">{{displayName this}}</a></li>
    {{/each}}
  {{else}}
    {{#each collections}}
      <li><a href="{{route}}">{{displayName this}}</a></li>
    {{/each}}
  {{/if}}
</ul>
```

## Écrire le HTML commun

Les deux layouts décrivent ce qui change d’une page à l’autre. Le [wrapper](/fr/reference/glossary/#wrapper) contient le HTML qu’ils partagent, de `<!doctype html>` à `</html>`.

### Insérer le bon layout

Dans une expression Handlebars, le signe `>` demande d’insérer un autre template. On appelle ce template un [partial](/fr/reference/glossary/#partial).

Par exemple, `{{> entry}}` insérerait toujours `entry.hbs`. Or, à l’accueil, il nous faut `index.hbs`. webette indique le nom à utiliser dans `layoutName`.

Lisez `{{> (lookup . "layoutName")}}` de l’intérieur vers l’extérieur.

1. Le point `.` désigne le contexte actuel. `lookup` y lit la valeur de `layoutName`.
2. Les parenthèses font évaluer cet appel en premier. Sur la page de **Mon entrée**, il renvoie `entry`.
3. `>` insère alors le partial `entry` dans `<main>`. Sur les deux index, il insère le partial `index`.

[Voir comment webette associe les noms aux fichiers](/fr/reference/handlebars/#inserer-un-partial).

### Donner un titre à l’onglet

À l’accueil, l’onglet doit afficher **Mon site**. Sur la page de l’entrée, on veut **Mon entrée · Mon site**.

Lisez `{{#unless (eq entry.route "/")}}` en commençant par les [parenthèses](/fr/reference/handlebars/#passer-le-resultat-a-un-autre-helper).

- Le helper `eq` de webette vérifie si l’adresse est `/`.
- Le helper `unless` de Handlebars affiche le titre de l’entrée et le point médian si la réponse est non.
- `{{/unless}}` ferme la condition.

Le nom du site vient après la condition. Il apparaît donc toujours.

Sur un index, webette fournit aussi un objet `entry` au wrapper. Pour l’accueil, cet objet reprend les données du dossier `index` et reçoit l’adresse `/`. Le test sur `entry.route` laisse donc uniquement le titre du site dans l’onglet.

**Ma collection** n’a pas de dossier `index`. Pour son index automatique, webette fournit au wrapper un objet `entry` avec le nom et l’adresse de la collection. L’onglet affiche **Ma collection · Mon site**.

### Assembler le wrapper

À la fin du wrapper, `{{{liveReloadScript}}}` permet à webette d’actualiser l’aperçu quand vous enregistrez un fichier.

**`_templates/wrapper/wrapper.hbs`**

```hbs
<!doctype html>
<html lang="{{site.lang}}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>
    {{#unless (eq entry.route "/")}}
      {{displayName entry}} ·
    {{/unless}}
    {{site.title}}
  </title>
</head>
<body>
  <a href="/">{{site.title}}</a>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

## Prévoir les erreurs

Le wrapper contient déjà un lien vers l’accueil. Les deux derniers layouts donnent un titre aux pages d’erreur et aux dossiers dont la liste des fichiers est masquée.

**`_templates/layout/not-found.hbs`**

```hbs
<h1>Page introuvable</h1>
```

**`_templates/layout/access-forbidden.hbs`**

```hbs
<h1>Accès refusé</h1>
```

## Générer le site

Dans le terminal, depuis le dossier `webette`, lancez la commande [`build`](/fr/reference/command-line/#generer-le-site).

```sh
bun run packages/engine/src/cli.ts build ../mon-site
```

> [!CHECK]
> Si la génération échoue, vérifiez [le dossier du terminal](/fr/reference/command-line/#choisir-le-dossier) et [les cinq chemins de templates](/fr/features/troubleshooting/#un-template-est-introuvable).

Retrouvez les deux index et l’entrée dans `mon-site/_public`.

| Fichier HTML | Contenu | Layout |
| --- | --- | --- |
| `index.html` | Index du site | `index.hbs` |
| `ma-collection/index.html` | Index de la collection | `index.hbs` |
| `ma-collection/mon-entree/index.html` | **Mon entrée** | `entry.hbs` |

Ces trois fichiers correspondent aux pages à parcourir. Vous trouverez aussi `404.html`. Ouvrez-le pour comparer le titre de la page, **Page introuvable**, écrit dans le layout, et celui de l’onglet, **Not found · Mon site**, écrit par le wrapper.

Le nom anglais vient de l’objet `entry` que le moteur fournit pour cette erreur. [Donner un titre français à l’onglet](/fr/reference/template-context/#traduire-le-titre-de-l-onglet).

## Parcourir le site

```sh
bun run packages/engine/src/cli.ts serve ../mon-site --port 0
```

Ouvrez l’adresse indiquée dans le terminal. Cliquez sur **Ma collection**, puis sur **Mon entrée**. Le titre vient du dossier `01 Mon entrée`. Dans le dernier paragraphe, les mots « en gras » apparaissent en caractères gras.

### Comparer le modèle et la page

Dans `.webette/build/model/entries/ma-collection/mon-entree.json`, cherchez `blocks`. Le premier bloc contient le texte Markdown dans `content.raw` et le paragraphe prêt à afficher dans `content.html`.

Dans le fichier d’origine `01 Texte.md`, remplacez le dernier paragraphe par `Je peux aussi écrire *en italique*.` et enregistrez. Les mots « en italique » s’affichent en italique sur la page. Dans `content.html`, ils sont maintenant entourés d’une balise `<em>`.

Rétablissez le paragraphe d’origine pour la suite du parcours, enregistrez et arrêtez l’aperçu avec **Ctrl+C**.
