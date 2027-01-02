# Tags et dates dans le thème

## Afficher les tags

`entry.tags` contient les lignes de [`tag.webt`](/fr/reference/webette-files/#tag-webt). Dans `{{#each entries}}`, utilisez `tags`.

```hbs
{{#each entry.tags}}
  <span>#{{this}}</span>
{{/each}}
```

**`tag.webt`**

```text
texte
markdown
```

## Créer les pages de tags

`tags.generatePages` vaut `true` par défaut. Les deux layouts portent des noms réservés dans le dossier du thème.

| Layout | Données | Pages par défaut |
| --- | --- | --- |
| `layout/tag-index.hbs` | `tags` | `/tag/` et `/collection/tag/` |
| `layout/tag-page.hbs` | `tag`, `entries` | `/tag/texte/` et `/collection/tag/texte/` |

**`layout/tag-index.hbs`**

```hbs
<h1>{{entry.name}}</h1>
<ul>
  {{#each tags}}
    <li><a href="{{tagRoute this ../collection}}">{{this}}</a></li>
  {{/each}}
</ul>
```

**`layout/tag-page.hbs`**

```hbs
<h1>#{{tag}}</h1>
<ul>
  {{#each entries}}
    <li><a href="{{route}}">{{displayName this}}</a></li>
  {{/each}}
</ul>
```

### Lier les tags d’une entrée

```hbs
{{#each entry.tags}}
  {{#if @root.tagPagesEnabled}}
    <a href="{{tagRoute this}}">#{{this}}</a>
  {{else}}
    <span>#{{this}}</span>
  {{/if}}
{{/each}}
```

`tagRoute` tient compte des [réglages de génération](/fr/reference/site-configuration/#tags) et distingue les tags qui donnent le même slug. Les listes excluent les entrées non listées.

## Choisir la destination des liens

| Appel dans `{{#each entry.tags}}` | Destination |
| --- | --- |
| `{{tagRoute this}}` | Collection courante si `collectionTag` et les liens locaux sont actifs, sinon site entier |
| `{{tagRoute this @root.collection}}` | Collection fournie, même si sa page de tag est désactivée |

### Pages du site uniquement

Propriété de `webette.config.ts`.

```ts
"tags": {
  "generatePages": true,
  "pages": { "collectionIndex": false, "collectionTag": false }
}
```

### Pages des collections uniquement

```ts
"tags": {
  "generatePages": true,
  "pages": { "siteIndex": false, "siteTag": false }
}
```

Une entrée hors collection n’a alors aucune page de tag. Cette boucle affiche ses tags sans lien.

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

## Fixer une date

```hbs
<time datetime="{{entry.createdAt}}">{{formatDate entry.createdAt dateStyle="long"}}</time>
```

| Champ | Date automatique | Fichier du [plugin de dates](/fr/features/plugins/#installer-un-plugin) |
| --- | --- | --- |
| `entry.createdAt` | Première génération | `created.webt` |
| `entry.updatedAt` | Dernière modification | `updated.webt` |

[Format des dates et fuseau horaire](/fr/features/tags-and-dates/#fixer-une-date) · [Options de `formatDate`](/fr/reference/template-helpers/#dates-et-calculs)
