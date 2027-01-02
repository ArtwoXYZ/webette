# Ajouter un menu et une feuille de style

Reprenez le dossier `mon-site` [créé dans la première leçon](/fr/developers/first-site/). Vos trois pages affichent déjà du texte et des liens. Vous allez ajouter un menu à l’accueil, donner une couleur aux liens et afficher une image dans l’entrée.

Les templates, la feuille de style et les autres fichiers qui donnent aux pages leur présentation forment le **[thème](/fr/reference/glossary/#theme)** du site.

Tous les fichiers de cette leçon se trouvent dans `mon-site/_templates`. Chaque extrait donne le fichier entier.

## Créer un partial

Ouvrez `layout/index.hbs` et `layout/entry.hbs`. Les deux fichiers utilisent la même boucle `{{#each blocks}}` pour afficher le texte. Pour y ajouter les images une seule fois, placez cette boucle dans un fichier commun, `blocks.hbs`.

Les deux layouts pourront alors insérer `blocks.hbs` par son nom. C’est ce qu’on appelle un [partial](/fr/reference/glossary/#partial). Vous avez déjà utilisé ce principe pour [insérer le bon layout](/fr/developers/first-site/#inserer-le-bon-layout) dans le wrapper.

Pour savoir s’il faut afficher du texte, une image ou un lecteur, le template lit le champ `type` de chaque bloc.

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

Pour une image, `unless` vérifie que le texte ne l’affiche pas déjà. Si `content.meta.renderedInline` vaut `true`, la boucle passe à la suite.

Sinon, le [helper `image` de webette](/fr/reference/template-helpers/#images-et-assets) crée la balise HTML. `this` lui donne le bloc et `alt=name` lui passe le nom de l’image comme texte alternatif.

## Partager le rendu entre les layouts

Le même mot, `blocks`, sert ici à deux choses.

- Dans les layouts, `{{> blocks}}` insère le template `partial/blocks.hbs`. Vous avez choisi ce nom en créant le fichier.
- Dans le partial, `{{#each blocks}}` parcourt la liste des blocs que webette fournit dans le [contexte du layout](/fr/reference/template-context/#lire-les-donnees-dans-une-boucle).

Remplacez le contenu des deux layouts. Sur la page de l’entrée, le lien de retour s’affiche seulement si l’entrée appartient à une collection.

Quand vous créez une cartouche, pensez à signaler les [brouillons](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon) dans l’aperçu. Sur la page de l’entrée, `{{#if entry.isDraft}}` affiche la mention **Brouillon** au-dessus du titre si le dossier contient `draft.webt`.

**`_templates/layout/entry.hbs`**

```hbs
<article>
  {{#if collection}}
    <a href="{{collection.route}}">← {{displayName collection}}</a>
  {{/if}}
  {{#if entry.isDraft}}<p class="draft">Brouillon</p>{{/if}}
  <h1>{{displayName entry}}</h1>
  {{> blocks}}
</article>
```

Sur l’index de la collection, la boucle `{{#each entries}}` affiche un lien par entrée et son résumé si elle en a un. Dans la boucle, `{{#if isDraft}}` permet d’ajouter la même mention à côté du lien.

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
    <h2>
      <a href="{{route}}">{{displayName this}}</a>
      {{#if isDraft}}<span class="draft">Brouillon</span>{{/if}}
    </h2>
    {{#if description}}<p>{{description}}</p>{{/if}}
  {{/each}}
{{else}}
  {{#menu}}
    <ul>
      {{#each items}}
        <li>
          <a href="{{route}}">
            {{#if entry}}{{displayName entry}}{{else}}{{displayName collection}}{{/if}}
          </a>
          {{#if entry.isDraft}}<span class="draft">Brouillon</span>{{/if}}
        </li>
      {{/each}}
    </ul>
  {{/menu}}
{{/if}}
```

## Relier le CSS au wrapper

Gardez la structure du [wrapper du site](/fr/developers/first-site/#assembler-le-wrapper). Ajoutez un bandeau et un lien vers la feuille de style.

La feuille de style fait partie des [assets](/fr/reference/glossary/#asset) du thème. Le helper `{{asset 'style.css'}}` produit `/assets/style.css` grâce aux [chemins définis dans la configuration](/fr/reference/site-configuration/#templates-et-assets).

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

Créez le dossier `assets` dans `_templates`. Dans le fichier suivant, `--accent` donne leur couleur aux liens du contenu et à la première bande du logo. Le lien du bandeau garde la couleur du texte grâce à `header a { color: inherit; }`.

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
.draft {
  width: fit-content;
  padding: .2em .55em;
  border-radius: .25em;
  background: var(--ink);
  color: #fff8e9;
  font: bold .9rem/1.5 system-ui, sans-serif;
  vertical-align: middle;
}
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
bun run packages/engine/src/cli.ts serve "/chemin/vers/mon-site" --port 0
```

1. Sur la page d’accueil, cliquez sur **Ma collection**, puis sur **Mon entrée**. Le bandeau doit rester en haut des trois pages.
2. <a href="/assets/images/salon.webp" download="02 Le salon jaune.webp">Téléchargez la carte postale du salon jaune</a> et glissez `02 Le salon jaune.webp` dans `Ma collection/01 Mon entrée`. Vérifiez qu’elle apparaît sous le texte. Pour la placer entre deux paragraphes, [insérez-la dans le Markdown](/fr/features/images/#placer-l-image-dans-le-texte).
3. Si vous avez inséré l’image dans le Markdown, retirez la ligne ajoutée. Retirez ensuite `02 Le salon jaune.webp` et arrêtez le serveur avec **Ctrl+C**.

![L’entrée après le retrait de l’image, avec le bandeau Mon site, le lien Ma collection, le titre et les deux paragraphes.](/assets/downloads/label-fr.png)
