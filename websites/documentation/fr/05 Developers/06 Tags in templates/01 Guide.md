# Afficher les tags et les dates

Le fichier [`tag.webt`](/fr/reference/webette-files/#tag-webt) d’une entrée contient ses [tags](/fr/reference/glossary/#tag). Le template peut les afficher tels quels ou faire de chaque tag un lien vers la liste des entrées qui le partagent.

Dans **Mon site**, ouvrez le dossier `Ma collection/01 Mon entrée`. Créez `tag.webt` avec ces deux lignes.

```text
texte
markdown
```

## Afficher les tags

Ouvrez le layout des entrées. Dans **Mon site**, il s’agit de `_templates/layout/entry.hbs`. Pour un autre thème, vérifiez le chemin indiqué dans [`templates.default.layout`](/fr/reference/site-configuration/#templates-et-assets). Placez cette boucle juste après le titre, sous `</h1>`.

```hbs
{{#each entry.tags}}
  <span>#{{this}}</span>
{{/each}}
```

Dans l’aperçu, ouvrez **Ma collection**, puis **Mon entrée**. Vous devez lire **#texte #markdown** sous le titre. Pour afficher les tags sans en faire des liens, cette boucle suffit.

## Créer les pages de tags

Créez ces deux fichiers. Le premier affiche la liste des tags, le second les entrées qui portent un tag donné.

Pour ces pages, le moteur demande deux [partials](/fr/reference/glossary/#partial) par leur nom, `tag-index` et `tag-page`. Gardez ces noms de fichiers. Il n’y a aucun chemin à ajouter dans `templates.default`.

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

La génération de ces pages est active par défaut. Si votre `webette.config.ts` contient `"generatePages": false` dans `tags`, passez la valeur à `true`.

Dans le layout de l’entrée, remplacez la boucle précédente par celle-ci.

```hbs
{{#each entry.tags}}
  {{#if @root.tagPagesEnabled}}
    <a href="{{tagRoute this}}">#{{this}}</a>
  {{else}}
    <span>#{{this}}</span>
  {{/if}}
{{/each}}
```

Relancez **Test** et cliquez sur **#texte**. Vous arrivez sur `/ma-collection/tag/texte/`, qui liste les entrées de cette collection portant le tag `texte`.

Pour retrouver les entrées de toutes les collections qui portent ce tag, ouvrez `/tag/texte/`. Les index de tous les tags se trouvent à `/ma-collection/tag/` pour la collection et à `/tag/` pour le site.

Gardez le helper `tagRoute` pour les liens. Si deux tags donnent le même [slug](/fr/reference/glossary/#slug), webette ajoute un numéro à l’un des deux pour leur donner des adresses distinctes.

Les [entrées non listées](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) restent absentes des listes. Pour limiter les pages générées, consultez [la configuration des tags](/fr/reference/site-configuration/#tags).

## Choisir la destination des liens

Avec les réglages par défaut, `{{tagRoute this}}` renvoie à la page du tag dans la collection en cours. Pour regrouper les résultats du site entier, gardez uniquement les pages globales. Dans `webette.config.ts`, remplacez le champ `tags` du cours par celui-ci.

```ts
"tags": {
  "generatePages": true,
  "pages": { "collectionIndex": false, "collectionTag": false }
}
```

Le lien **#texte** pointe maintenant vers `/tag/texte/`. Désactiver `collectionTag` change aussi la destination implicite. En revanche, `{{tagRoute this ../collection}}` demande explicitement la page locale si la collection est fournie.

### Garder uniquement les pages de chaque collection

Si vous préférez les pages locales, remplacez le champ `tags` par celui-ci.

```ts
"tags": {
  "generatePages": true,
  "pages": { "siteIndex": false, "siteTag": false }
}
```

Une entrée hors collection, comme **Contact**, n’a alors plus de page pour ses tags. Dans la boucle du layout, `@root.tagPagesEnabled` indique si les pages de tags sont activées pour cette entrée. Testez aussi la présence de `@root.collection` avant de créer le lien.

```hbs
{{#each entry.tags}}
  {{#unless @root.tagPagesEnabled}}
    <span>#{{this}}</span>
  {{else if @root.collection}}
    <a href="{{tagRoute this @root.collection}}">#{{this}}</a>
  {{else}}
    <span>#{{this}}</span>
  {{/unless}}
{{/each}}
```

Avec ce réglage, le tag **#texte** ouvre `/ma-collection/tag/texte/` depuis **Mon entrée**. Sur la page de **Contact**, le même tag apparaît en texte simple.

## Fixer une date

Le moteur mémorise la première génération et la dernière modification. Pour reprendre une entrée plus ancienne, [installez le plugin de dates](/fr/features/plugins/#installer-un-plugin).

1. Dans `Ma collection/01 Mon entrée`, créez `created.webt` contenant uniquement `2025-03-08`.
2. Si vous connaissez la date de révision, écrivez-la dans `updated.webt`. Vous pouvez préciser l’heure et le décalage par rapport à UTC, par exemple `2025-03-15T12:30:00+01:00`. La révision doit être postérieure ou égale à la publication.
3. Dans `_templates/layout/entry.hbs`, ajoutez cette ligne sous le titre, puis générez le site.

```hbs
<time datetime="{{entry.createdAt}}">{{formatDate entry.createdAt dateStyle="long"}}</time>
```

Vérifiez la date sur l’entrée et la valeur `createdAt` dans [son fichier JSON](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index).

Une date sans heure vaut minuit UTC. Selon le fuseau horaire de l’ordinateur qui génère le site, la date affichée peut tomber la veille. Pour une heure locale précise, indiquez le décalage comme pour la révision.

Ces dates servent au tri et au sitemap. Retirez le fichier correspondant pour retrouver la date automatique.
