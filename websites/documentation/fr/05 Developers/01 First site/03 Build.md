## Une entrée et deux index

webette crée automatiquement deux [index](/fr/reference/glossary/#index) pour ce site. Les templates déterminent ce qu’ils affichent.

- L’**index du site** sert d’accueil. Il affichera un message de bienvenue et un lien vers **Ma collection**.
- L’**index de la collection** listera ses entrées. Pour le moment, il n’y aura qu’un lien, **Mon entrée**.

Ce lien ouvre la troisième [page](/fr/reference/glossary/#page), celle de l’entrée. Le texte viendra du bloc `01 Texte.md`.

Le nom `index` est réservé. Un dossier `index` à la racine du site permet d’ajouter des blocs à l’accueil. Dans une collection, il permet d’enrichir l’index de cette collection.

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

Gardez le terminal dans **webette** pour toutes les leçons. Créez un dossier **mon-site** vide à côté du dépôt, dans le même dossier de travail. Depuis le dépôt, son chemin est `../mon-site`.

Si vous avez déjà fait le parcours sans code, gardez votre premier site à part. Ici, on écrit aussi les fichiers que fournissait la cartouche.

```text
atelier/
├── webette/     ← terminal ici
└── mon-site/    ← vos fichiers ici
```

## Créer les deux blocs de texte

Les chemins des exemples partent de `mon-site`. Créez les dossiers indiqués et enregistrez chaque fichier en UTF-8. Commencez par le bloc de texte de l’index du site.

**`index/01 Accueil.md`**

```md
Bienvenue sur mon site.
```

Créez maintenant `Ma collection`, puis sa première entrée, `01 Mon entrée`. Ajoutez un bloc de texte à cette entrée.

Le template utilisera le nom de l’entrée comme titre principal. Vous pouvez donc commencer les intertitres du bloc à `##`.

**`Ma collection/01 Mon entrée/01 Texte.md`**

```md
J’ai réservé un coin de la cuisine pour mes semis.

## Mon intertitre

Un sachet de graines, un peu de terre et **trois pots**.
```

Ces trois lignes de texte forment un seul **bloc**. La ligne `## Mon intertitre` crée un titre à l’intérieur de ce bloc. Le titre principal viendra du dossier de l’entrée.

## Indiquer où trouver les templates

Un [template](/fr/reference/glossary/#template) décrit comment afficher les données du site en HTML. Le fichier qui organise le contenu d’un type de page s’appelle un [layout](/fr/reference/glossary/#layout).

Dans `webette.config.ts`, `templates.root` désigne le dossier des templates. Les chemins de `templates.default` partent de ce dossier.

Nous avons choisi `entry.hbs` pour le layout des entrées. C’est la ligne `"layout": "layout/entry.hbs"` qui lui donne ce rôle.

Dans un portfolio, vous pourriez appeler le fichier `project.hbs` et indiquer `"layout": "layout/project.hbs"`.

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

Vous venez de donner un titre à votre site dans la configuration. Comment le faire apparaître en haut de chaque page ?

Un fichier `.hbs` contient du HTML et des expressions [Handlebars](/fr/reference/handlebars/). Quand webette génère la page, Handlebars remplace chaque expression entre doubles accolades par sa valeur.

| Dans le template | Dans la page HTML |
| --- | --- |
| `<a href="/">{{site.title}}</a>` | `<a href="/">Mon site</a>` |

Le point dans `site.title` se lit de gauche à droite. Dans l’objet `site`, prenez la valeur de `title`. Vous retrouverez aussi `site.lang` pour la langue.

**D’où viennent ces noms ?** webette fournit les données de la page à Handlebars. Ces données forment le [contexte](/fr/reference/glossary/#contexte). Vous pouvez consulter les [champs disponibles pour chaque page](/fr/reference/template-context/#contexte-commun).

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

Dans notre texte, webette transforme `**trois pots**` en `<strong class="webt-md">trois pots</strong>`. Le navigateur affiche donc **trois pots** en gras.

Avec deux accolades, on lirait les balises à l’écran. Gardez les doubles accolades pour du texte et [réservez les triples au HTML de confiance](/fr/reference/handlebars/#inserer-du-html).

### Créer un lien par entrée

Lisez `{{#each entries}}` comme « pour chaque entrée de la collection ».

Dans `index.hbs`, il suffit d’écrire le HTML d’un seul lien. La boucle le répète pour chaque entrée de **Ma collection**.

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

Et si vous avez besoin du titre du site à cet endroit ? Le [contexte du template](/fr/reference/template-context/#lire-les-donnees-dans-une-boucle) explique comment retrouver les données de la page depuis la boucle.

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

D’où vient `entry` sur un index ? À l’accueil, webette reprend l’entrée du dossier `index` et lui donne l’adresse `/` pour le rendu. Le test écarte donc son nom.

**Ma collection** n’a pas de dossier `index`. Pour son index automatique, webette fournit au wrapper un objet `entry` avec le nom et l’adresse de la collection. L’onglet affiche **Ma collection · Mon site**.

### Assembler le wrapper

Le dernier emplacement, `{{{liveReloadScript}}}`, permet à webette d’actualiser l’aperçu quand vous enregistrez un fichier.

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

## Lancer le build

Depuis `webette`, lancez la génération du site, aussi appelée [build](/fr/reference/glossary/#build).

```sh
bun run packages/engine/src/cli.ts build ../mon-site
```

> [!CHECK]
> Si le build échoue, vérifiez [le dossier du terminal](/fr/reference/command-line/#choisir-le-dossier) et [les cinq chemins de templates](/fr/features/troubleshooting/#un-template-est-introuvable).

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

Ouvrez l’adresse indiquée dans le terminal. Cliquez sur **Ma collection**, puis sur **Mon entrée**. Le titre vient du nom de l’entrée. Dans le bloc de texte, « trois pots » apparaît en gras.

### Comparer le modèle et la page

Dans `_public/_model/entries/ma-collection/mon-entree.json`, cherchez `blocks`. Le premier bloc contient le texte Markdown dans `content.raw` et le paragraphe prêt à afficher dans `content.html`.

Dans le fichier d’origine `01 Texte.md`, remplacez `**trois pots**` par `**quatre pots**`. Le texte en gras change sur la page de l’entrée. Le lien dans la collection garde le même titre. Vous venez de modifier un bloc sans changer le nom de l’entrée.

Rétablissez « trois pots » et arrêtez l’aperçu avec **Ctrl+C**.
