## Une entrée et deux index

webette crée automatiquement deux **index** pour ce site. Les templates déterminent ce qu’ils affichent.

- L’**index du site** sert d’accueil. Il affichera un message de bienvenue et un lien vers **Ma collection**.
- L’**index de la collection** listera ses entrées. Pour le moment, il n’y aura qu’un lien, **Mon entrée**.

Ce lien ouvre la troisième page, celle de l’entrée. Le texte viendra du bloc `01 Texte.md`.

Le nom `index` est réservé. Un dossier `index` à la racine du site permet d’ajouter des blocs à l’accueil. Dans une collection, il permet d’enrichir l’index de cette collection.

Pour suivre la leçon, il suffit de connaître les bases du HTML et de savoir ouvrir un terminal.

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

## Créer les deux blocs de texte

Les chemins des exemples partent de `mon-site`. Créez les dossiers indiqués et enregistrez chaque fichier en UTF-8. Commencez par le bloc de texte de l’index du site.

**`index/01 Accueil.md`**

```md
Bienvenue sur mon site.
```

Créez maintenant `Ma collection`, puis sa première entrée, `01 Mon entrée`. Ajoutez un bloc de texte à cette entrée. Le template utilisera le nom de l’entrée comme titre principal. Vous pouvez donc commencer les intertitres du bloc à `##`.

**`Ma collection/01 Mon entrée/01 Texte.md`**

```md
J’ai réservé un coin de la cuisine pour mes semis.

## Le matériel

Un sachet de graines, un peu de terre et **trois pots**.
```

## Indiquer où trouver les templates

Un **template** est un fichier HTML avec des emplacements pour les données du site. Dans `webette.config.ts`, `templates.root` désigne le dossier des templates. Les chemins de `templates.default` partent de ce dossier.

Nous avons choisi `entry.hbs` pour le layout des entrées. C’est la ligne `"layout": "layout/entry.hbs"` qui lui donne ce rôle. Dans un portfolio, vous pourriez appeler le fichier `project.hbs` et indiquer `"layout": "layout/project.hbs"`.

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

## Afficher les index et l’entrée

Un même layout affiche les deux index. Les doubles accolades délimitent des expressions [Handlebars](https://handlebarsjs.com/guide/).

- À l’accueil, `blocks` fournit le message de bienvenue. La boucle sur `collections` crée un lien par collection.
- Dans l’index de **Ma collection**, `collection` désigne la collection ouverte. La boucle sur `entries` crée un lien par entrée.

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

Dans `{{#each entries}}`, `this` désigne l’entrée en cours. `{{route}}` donne son adresse et le helper `{{displayName this}}` son titre. Avec une seule entrée, cette boucle produit un seul lien, `<a href="/ma-collection/mon-entree/">Mon entrée</a>`.

Le layout de l’entrée reçoit `entry` et ses `blocks`. `{{#each blocks}}` parcourt ces blocs dans l’ordre. Les triples accolades insèrent le HTML que webette a tiré du Markdown. Réservez-les au contenu que vous maîtrisez. Le [contexte des templates](/fr/reference/template-context/#contexte-commun) détaille les données disponibles dans chaque boucle.

**`_templates/layout/entry.hbs`**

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

Retrouvez les deux index et l’entrée dans `mon-site/_public`.

| Fichier HTML | Contenu | Layout |
| --- | --- | --- |
| `index.html` | Index du site | `index.hbs` |
| `ma-collection/index.html` | Index de la collection | `index.hbs` |
| `ma-collection/mon-entree/index.html` | **Mon entrée** | `entry.hbs` |

Chaque adresse a son propre fichier `index.html`. Pour savoir quel template produit le HTML, regardez le rôle du dossier source.

## Parcourir le site

```sh
bun run packages/engine/src/cli.ts serve ../mon-site --port 0
```

Ouvrez l’adresse indiquée dans le terminal. Cliquez sur **Ma collection**, puis sur **Mon entrée**. Le titre vient du nom de l’entrée. Dans le bloc de texte, « trois pots » apparaît en gras.

> [!TIP]
> Si le build échoue, vérifiez [le dossier du terminal](/fr/reference/command-line/#choisir-le-dossier) et [les cinq chemins de templates](/fr/features/troubleshooting/#un-template-est-introuvable).

Laissez l’aperçu ouvert pour [retrouver cette entrée dans le modèle de données](/fr/concept/the-webette-model/#lire-le-dossier).
