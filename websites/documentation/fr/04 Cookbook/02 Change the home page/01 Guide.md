# Layout d’accueil

| À modifier | Emplacement |
| --- | --- |
| Texte ou images de l’accueil | [Dossier `index/`](/fr/features/navigation-and-indexes/) à la racine du site |
| Présentation de tous les index | `templates.default.index` |
| Présentation de l’accueil seul | `templates.custom.index.root` |

## Affecter le layout à l’accueil

Dans [`webette.config.ts`](/fr/reference/site-configuration/#templates-et-assets), propriété de `templates`.

```ts
"custom": { "index": { "root": "layout/home.hbs" } },
```

Le chemin part de `templates.root`. Pour `"_templates"`, le fichier est `_templates/layout/home.hbs`. Sans `custom.index.root`, webette utilise `default.index`.

## Données de l’accueil

| Champ | Contenu |
| --- | --- |
| `site.title` | Titre du site |
| `blocks` | Blocs du dossier `index/` |
| `collections` | Collections listées |
| `rootEntries` | Entrées listées hors collection |

### Texte et liens

Ce layout affiche les blocs Markdown et les liens vers les collections et les entrées hors collection.

```hbs
<h1>{{site.title}}</h1>
{{#each blocks}}
  {{#if (eq type "markdown")}}{{{content.html}}}{{/if}}
{{/each}}
<ul>
  {{#each collections}}
    <li><a href="{{route}}">{{displayName this}}</a></li>
  {{/each}}
  {{#each rootEntries}}
    <li><a href="{{route}}">{{displayName this}}</a></li>
  {{/each}}
</ul>
```

[Autres types de blocs](/fr/developers/media-in-templates/) · [Ordre des règles de layout](/fr/reference/template-context/#choix-du-layout)
