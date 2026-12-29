# Changer la page d’accueil

Dans la [cartouche Blog](/fr/concept/learn-more/), un même modèle affiche l’accueil et la liste des billets à l’adresse `/posts/`. Vous pouvez séparer les deux.

## Changez d’abord le texte

Ouvrez `index/01 Introduction.md` dans le dossier du site. Remplacez le texte d’exemple par une phrase de présentation. Cliquez sur **Test** et vérifiez que seule l’introduction de la page d’accueil a changé.

## Créez un modèle

Créez le fichier `_templates/layout/home.hbs` pour remplacer la liste des billets par un seul lien. Il reprend le fragment `blocks` fourni avec la cartouche.

```hbs
<main id="main">
  <header class="intro">
    <h1>{{site.title}}</h1>
    {{> blocks}}
  </header>
  {{#each collections}}
    <p><a href="{{route}}">Lire les billets →</a></p>
  {{/each}}
</main>
```

## Indiquez à webette où s’en servir

Dans `webette.config.ts`, repérez `"templates": {` et insérez cette ligne juste en dessous. Conservez la virgule finale. Si vous avez déjà une section `custom`, ajoutez-y la nouvelle option.

```ts
custom: { index: { root: "layout/home.hbs" } },
```

Rechargez l’accueil et cliquez sur **Lire les billets**. Vous retrouvez la liste complète à l’adresse `/posts/`. Pour revenir à l’accueil d’origine, retirez la ligne que vous venez d’ajouter.
