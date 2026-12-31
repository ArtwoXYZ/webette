# Ajouter des tags et une date

Un tag regroupe des articles de rubriques différentes sans déplacer leurs dossiers. Pour l’essayer, ouvrez `Articles/01 Mon article` dans [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel). Les tags sont lus par le moteur. Pour choisir une date de publication, on utilisera [un plugin](#fixer-une-date).

## Étiqueter un article

Enregistrez un fichier `tag.webt` à côté de `01 Texte.md`. Écrivez un tag par ligne.

```text
semis
cuisine
```

Dans `_templates/layout/post.hbs`, placez cette boucle juste après le titre `</h1>`.

```hbs
{{#each entry.tags}}
  <span>#{{this}}</span>
{{/each}}
```

Dans **Test → Site web → Articles → Mon article**, vous devez lire **#semis #cuisine**. Vous pouvez vous arrêter là pour de simples étiquettes. Le thème du cours laisse les pages de tags désactivées.

## Créer les pages de tags

Créez ces deux fichiers. Le premier affiche la liste des tags, le second les articles qui portent un tag donné.

**`_templates/layout/tag-index.hbs`**

```hbs
<h1>{{entry.name}}</h1>
<ul>
  {{#each tags}}
    <li><a href="{{tagRoute this ../collection}}">{{this}}</a></li>
  {{/each}}
</ul>
```

**`_templates/layout/tag-page.hbs`**

```hbs
<h1>#{{tag}}</h1>
<ul>
  {{#each entries}}
    <li><a href="{{route}}">{{displayName this}}</a></li>
  {{/each}}
</ul>
```

Dans `webette.config.ts`, remplacez `"generatePages": false` par `"generatePages": true` dans `tags`. Dans `layout/post.hbs`, remplacez la boucle des étiquettes par celle-ci.

```hbs
{{#each entry.tags}}
  {{#if @root.tagPagesEnabled}}
    <a href="{{tagRoute this}}">#{{this}}</a>
  {{else}}
    <span>#{{this}}</span>
  {{/if}}
{{/each}}
```

Relancez **Test** et cliquez sur **#semis**. Vous arrivez sur `/articles/tag/semis/`, qui liste les articles de cette rubrique. Pour réunir toutes les rubriques, ouvrez `/tag/semis/`. Les index sont `/articles/tag/` et `/tag/`.

`tagRoute` s’occupe des homonymes, par exemple `C#` et `C++`. Les [pages hors menu](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) restent absentes des listes. Pour limiter les pages générées, consultez [la configuration des tags](/fr/reference/site-configuration/#tags).

## Fixer une date

Le moteur mémorise la première génération et la dernière modification. Pour reprendre un article plus ancien, [installez le plugin de dates](/fr/features/plugins/#installer-un-plugin).

1. Dans `Articles/01 Mon article`, créez `created.webt` contenant uniquement `2025-03-08`.
2. Si vous connaissez la date de révision, écrivez-la dans `updated.webt`. Exemple avec l’heure et le fuseau, `2025-03-15T12:30:00+01:00`. La révision doit être postérieure ou égale à la publication.
3. Dans `_templates/layout/post.hbs`, ajoutez cette ligne sous le titre, puis relancez le build.

```hbs
<time datetime="{{entry.createdAt}}">{{formatDate entry.createdAt dateStyle="long"}}</time>
```

Vérifiez la date sur l’article et la valeur `createdAt` dans [son fichier JSON](/fr/reference/model-and-history/#retrouver-une-page). Une date sans heure vaut minuit UTC. Selon le fuseau de l’ordinateur du build, la date affichée peut tomber la veille. Pour une heure locale précise, indiquez le décalage comme pour la révision.

Ces dates servent au tri et au sitemap. Retirez le fichier correspondant pour retrouver la date automatique.
