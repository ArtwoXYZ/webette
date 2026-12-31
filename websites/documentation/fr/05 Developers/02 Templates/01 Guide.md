# Créer le thème du site

Sur [le site de la première leçon](/fr/developers/first-site/#lancer-le-build), `index.hbs` et `entry.hbs` utilisent la même boucle pour afficher les textes. Pour y ajouter les images, il faudrait la modifier deux fois.

Nous allons la déplacer dans un fichier partagé.

Si vous avez lancé `serve`, arrêtez-le avec **Ctrl+C**. Les chemins ci-dessous partent de `mon-site`. Chaque extrait donne le fichier entier.

## Créer un partial

Un [partial](/fr/reference/glossary/#partial) est un template qu’on appelle par son nom. Le [wrapper](/fr/reference/glossary/#wrapper) s’en sert déjà pour [insérer le bon layout](/fr/developers/first-site/#inserer-le-bon-layout). Cette fois, les deux [layouts](/fr/reference/glossary/#layout) appelleront le même fichier, `blocks.hbs`.

Comment choisir entre un paragraphe, une image et un lecteur ? Le champ `type` indique ce que contient le bloc en cours.

Dans `{{#if (eq type "image")}}`, le helper `eq` compare ce champ à `"image"` et `if` utilise le résultat du test.

Créez le dossier `partial` au singulier dans `_templates`. Ajoutez-y ce fichier.

**`_templates/partial/blocks.hbs`**

```hbs
{{#each blocks}}
  {{#if (eq type "markdown")}}
    {{{content.html}}}
  {{else if (eq type "text")}}
    <p class="text">{{content.raw}}</p>
  {{else if (eq type "image")}}
    {{#unless content.meta.renderedInline}}
      {{image this alt=name}}
    {{/unless}}
  {{else if (eq type "audio")}}
    <audio controls src="{{route}}" aria-label="{{name}}"></audio>
  {{else if (eq type "video")}}
    <video controls src="{{route}}" aria-label="{{name}}"></video>
  {{/if}}
{{/each}}
```

Pour une image, `unless` vérifie que le texte n’affiche pas déjà la photo. Si `content.meta.renderedInline` vaut `true`, la boucle passe à la suite.

Sinon, le [helper `image` de webette](/fr/reference/template-helpers/#images-et-assets) crée la balise HTML. `this` lui donne le bloc et `alt=name` lui passe le nom de l’image comme texte alternatif.

## Partager le rendu entre les layouts

Dans `{{> blocks}}`, `blocks` est le nom du fichier `partial/blocks.hbs` sans son extension. Le partial reçoit le [contexte du layout](/fr/reference/template-context/#lire-les-donnees-dans-une-boucle). Sa boucle `{{#each blocks}}` parcourt la liste des blocs de ce contexte.

Remplacez les deux layouts. Sur la page de l’entrée, le lien de retour s’affiche seulement si l’entrée appartient à une collection.

**`_templates/layout/entry.hbs`**

```hbs
<article>
  {{#if collection}}
    <a href="{{collection.route}}">← {{displayName collection}}</a>
  {{/if}}
  <h1>{{displayName entry}}</h1>
  {{> blocks}}
</article>
```

Sur l’index d’une collection, `entries` contient ses entrées visibles.

À l’accueil, le [helper `menu`](/fr/reference/navigation-plans/#menu-automatique) rassemble les entrées hors collection et les collections. Ici, on n’affiche que le premier niveau.

**`_templates/layout/index.hbs`**

```hbs
<h1>
  {{#if collection}}
    {{displayName collection}}
  {{else}}
    {{site.title}}
  {{/if}}
</h1>
{{> blocks}}
{{#if collection}}
  {{#each entries}}
    <h2><a href="{{route}}">{{displayName this}}</a></h2>
    {{#if description}}<p>{{description}}</p>{{/if}}
  {{/each}}
{{else}}
  {{#menu}}
    <ul>
      {{#each items}}
        <li><a href="{{route}}">
          {{#if entry}}{{displayName entry}}{{else}}{{displayName collection}}{{/if}}
        </a></li>
      {{/each}}
    </ul>
  {{/menu}}
{{/if}}
```

## Relier le CSS au wrapper

Gardez la structure du [wrapper de la première leçon](/fr/developers/first-site/#assembler-le-wrapper). Ajoutez un bandeau et un lien vers la feuille de style.

La feuille de style fait partie des [assets](/fr/reference/glossary/#asset) du thème. Le helper `{{asset 'style.css'}}` produit `/assets/style.css` grâce aux [chemins définis dans la config](/fr/reference/site-configuration/#templates-et-assets).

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
  <link rel="stylesheet" href="{{asset 'style.css'}}">
</head>
<body>
  <header><a href="/">{{site.title}}</a></header>
  <main>{{> (lookup . "layoutName")}}</main>
  {{{liveReloadScript}}}
</body>
</html>
```

Créez le dossier `assets` dans `_templates`. Lisez d’abord les deux couleurs au début du fichier. Changez `--accent` pour modifier tous les liens d’un coup.

**`_templates/assets/style.css`**

```css
body {
  --ink: #1d312c;
  --accent: #ad3926;
  margin: 0 auto;
  max-width: 38rem;
  padding: 1.6rem 6vw 4rem;
  background: #fff8e9;
  color: var(--ink);
  font: 1.2rem/1.6 Georgia, serif;
  overflow-wrap: anywhere;
}
header {
  margin-bottom: 2rem;
  border-bottom: 2px solid;
  padding-bottom: 1rem;
  font: bold 1.1rem system-ui, sans-serif;
}
header a { color: inherit; text-decoration: none; }
header::before {
  content: "";
  display: inline-block;
  margin: 0 1.55rem 0 .2rem;
  width: .38rem;
  height: 1rem;
  background: var(--accent);
  box-shadow: .48rem 0 #e8a139, .96rem 0 #759e78;
  transform: skew(-20deg);
}
h1 { margin: .4em 0; font-size: clamp(2.4rem, 8vw, 4rem); line-height: 1.1; }
h2 { margin: 1.4em 0 .4em; font-size: 1.65rem; }
a { color: var(--accent); text-underline-offset: .2em; }
ul { padding: 0; list-style: none; }
li { padding: .8rem 0; border-top: 1px solid; }
input, button {
  max-width: 100%;
  box-sizing: border-box;
  background: #fffdf6;
  color: inherit;
  font: inherit;
  padding: .3em .55em;
  border: 1px solid;
  border-radius: .2rem;
}
input[type="search"] { display: block; width: 100%; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.text { white-space: pre-wrap; }
img, video { max-width: 100%; height: auto; }
audio { max-width: 100%; }
```

## Vérifier le thème

Depuis le terminal ouvert dans `webette`, relancez l’aperçu.

```sh
bun run packages/engine/src/cli.ts serve ../mon-site --port 0
```

1. Sur l’accueil crème, cliquez sur **Ma collection**, puis sur **Mon entrée**. Le bandeau doit rester en haut des trois pages.
2. Ajoutez une photo, par exemple `Ma collection/01 Mon entrée/02 Photo.jpg`. Vérifiez qu’elle apparaît sous le texte. Pour la déplacer, [insérez-la dans le Markdown](/fr/features/images/#placer-la-photo-dans-le-texte).
3. Retirez la photo d’essai, puis arrêtez le serveur avec **Ctrl+C**.

![L’entrée après le retrait de la photo, avec le bandeau Mon site, le lien Ma collection, le titre et les deux paragraphes.](/assets/downloads/label-fr.png)

Vous pouvez comparer vos fichiers à [Mon site (ZIP)](/assets/downloads/mon-site.zip). C’est le même [thème](/fr/reference/glossary/#theme), prêt à ouvrir dans la console. L’étape suivante consiste à [calculer le temps de lecture](/fr/developers/plugin/#choisir-un-hook) avant de rendre l’entrée.
