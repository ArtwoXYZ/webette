# Créer un site à partir de zéro

Vous allez générer trois pages avec deux fichiers Markdown. Depuis l’accueil, vous pourrez ouvrir la liste **Articles**, puis **Mon article**. Vous écrirez les templates qui donnent leur forme aux pages. webette remplira ces templates à partir de vos dossiers.

Il suffit de connaître les bases du HTML et de savoir ouvrir un terminal. Si vous avez déjà la [cartouche du manuel](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), gardez-la à part pour comparer vos fichiers après la [leçon sur les templates](/fr/developers/templates/#verifier-le-theme).

## Installer le moteur

Installez [Git](https://git-scm.com/install/) et [Bun](https://bun.sh/docs/installation). Ouvrez un terminal dans un dossier de travail vide et exécutez ces commandes dans l’ordre.

```sh
git clone https://tangled.org/artwo.xyz/webette
cd webette
bun install --frozen-lockfile
bun run packages/engine/src/cli.ts --version
```

La dernière commande affiche la version du moteur. Si vous avez déjà un clone à jour, ouvrez le terminal dans `webette` et reprenez à `bun install`.

Gardez le terminal dans **webette** pour toutes les leçons. Avec votre explorateur de fichiers ou votre éditeur, créez **mon-site** à côté de **webette**. Le chemin `../mon-site` permet de passer du dépôt au site.

```text
atelier/
├── webette/     ← terminal ici
└── mon-site/    ← vos fichiers ici
```

## Écrire les deux textes

Chaque chemin au-dessus d’un extrait part de `mon-site`. Créez les dossiers intermédiaires et enregistrez chaque fichier en UTF-8. Le premier texte est celui de l’accueil.

**`index/01 Accueil.md`**

```md
Bienvenue sur mon site.
```

Le second se trouve dans `Articles`, à l’intérieur du dossier de l’article. Le nom `01 Mon article` deviendra le titre de la page. Commencez donc les intertitres à `##`.

**`Articles/01 Mon article/01 Texte.md`**

```md
J’ai réservé un coin de la cuisine pour mes semis.

## Le matériel

Un sachet de graines, un peu de terre et **trois pots**.
```

## Indiquer où trouver les templates

Un **template** est un fichier HTML avec des emplacements pour les données du site. Dans `webette.config.ts`, `templates.root` désigne le dossier de ces fichiers. Les chemins de `default` partent de là. Les options `assets` et `tags` serviront aussi quand on fera la cartouche.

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
      "layout": "layout/post.hbs",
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

## Écrire le HTML commun

Le **wrapper** entoure toutes les pages. `{{site.title}}` lit le titre défini juste au-dessus. À l’intérieur de `main`, `{{> (lookup . "layoutName")}}` insère le **layout**, le template que webette a choisi pour cette page. Gardez cette ligne telle quelle. `liveReloadScript` sert à actualiser l’aperçu.

**`_templates/wrapper/wrapper.hbs`**

```hbs
<!doctype html>
<html lang="{{site.lang}}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{#unless (eq entry.route "/")}}{{displayName entry}} · {{/unless}}{{site.title}}</title>
</head>
<body>
  <a href="/">{{site.title}}</a>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

## Afficher la liste et l’article

Le même layout sert pour deux pages. À l’accueil, la boucle sur `collections` affiche le lien **Articles**. Dans cette rubrique, `collection` existe et la boucle sur `entries` liste ses articles. Les doubles accolades sont la syntaxe de [Handlebars](https://handlebarsjs.com/guide/).

**`_templates/layout/index.hbs`**

```hbs
<h1>{{#if collection}}{{displayName collection}}{{else}}{{site.title}}{{/if}}</h1>
{{#each blocks}}{{{content.html}}}{{/each}}
<ul>
  {{#if collection}}
    {{#each entries}}<li><a href="{{route}}">{{displayName this}}</a></li>{{/each}}
  {{else}}
    {{#each collections}}<li><a href="{{route}}">{{displayName this}}</a></li>{{/each}}
  {{/if}}
</ul>
```

Lisez la ligne `{{#each entries}}` comme une boucle. À chaque tour, `this` désigne un article. `{{route}}` imprime son adresse et le helper `{{displayName this}}` donne son titre. Avec nos dossiers, le premier tour crée le lien `<a href="/articles/mon-article/">Mon article</a>`. Le [contexte du template](/fr/reference/template-context/#contexte-commun) indique quelles données sont disponibles dans chaque boucle.

Le layout d’une page individuelle reçoit `entry` et ses `blocks`. Ici, le seul bloc est notre texte. Les triples accolades insèrent son HTML déjà préparé. Réservez-les au contenu que vous maîtrisez.

**`_templates/layout/post.hbs`**

```hbs
<h1>{{displayName entry}}</h1>
{{#each blocks}}{{{content.html}}}{{/each}}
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

Depuis `webette`, lancez la génération du site, aussi appelée **build**.

```sh
bun run packages/engine/src/cli.ts build ../mon-site
```

Vous devez trouver les trois pages suivantes dans `mon-site/_public`.

```text
index.html
articles/index.html
articles/mon-article/index.html
```

## Parcourir le site

```sh
bun run packages/engine/src/cli.ts serve ../mon-site --port 0
```

Ouvrez l’adresse locale affichée dans le terminal. Cliquez sur **Articles**, puis sur **Mon article**. Le titre vient du dossier. Vous devez lire « trois pots » en gras. Laissez ce terminal ouvert pour [suivre le trajet du texte jusqu’au HTML](/fr/concept/the-webette-model/#lire-le-dossier).

Le build échoue ? [Vérifiez les cinq chemins de templates](/fr/features/troubleshooting/#un-template-est-introuvable) et le [dossier du terminal](/fr/reference/command-line/#choisir-le-dossier).
