# Changer la page d’accueil

Dans [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), `/` et `/ma-collection/` utilisent tous les deux `_templates/layout/index.hbs`. On va afficher seulement le titre, une introduction et un lien sur l’accueil, tout en gardant Ma collection telle quelle.

## Changer le texte seul

Modifiez la première phrase de `index/01 Accueil.md`. Dans **Test → Site web**, ouvrez l’accueil puis **Ma collection**. Seul l’accueil a changé. Si vous souhaitiez simplement y écrire, vous avez terminé.

## Créer un layout

Créez `_templates/layout/home.hbs`. Ce [template](/fr/reference/glossary/#template) utilise le [partial `blocks`](/fr/developers/templates/#creer-un-partial) du thème. Les lignes dans `{{#each collections}}` se répètent pour chaque collection du site.

```hbs
<h1>{{site.title}}</h1>
{{> blocks}}
{{#each collections}}
  <p><a href="{{route}}">Explorer · {{displayName this}} →</a></p>
{{/each}}
```

Enregistrez le fichier. L’accueil reste identique pour l’instant, car il utilise encore `index.hbs`.

## Affecter le layout à l’accueil

Dans `webette.config.ts`, repérez `"templates": {`. Ajoutez cette ligne juste en dessous, en gardant la virgule. Si la clé `custom` existe, complétez son objet `index` avec la clé `root`.

```ts
custom: { index: { root: "layout/home.hbs" } },
```

Relancez **Test** et cliquez sur **Explorer · Ma collection →**. L’adresse se termine par `/ma-collection/` et la liste contient toujours **Mon entrée**. Le titre du bandeau ramène à l’accueil.

Pour revenir en arrière, retirez la règle ajoutée. Pour cibler une seule collection ou une entrée, consultez [le choix du layout](/fr/reference/template-context/#choix-du-layout).
