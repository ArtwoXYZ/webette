# Quel template modifier ?

[`templates.root`](/fr/reference/site-configuration/#templates-et-assets) définit le dossier du thème. Les chemins des [templates](/fr/reference/glossary/#template) `.hbs` sont relatifs à ce dossier.

## Trouver le bon template

| Élément à modifier | Où chercher dans le thème |
| --- | --- |
| En-tête, pied de page, titre de l’onglet | [Wrapper](/fr/reference/template-context/#wrapper) commun, `templates.default.wrapper` |
| Page d’une entrée | [Layout](/fr/reference/glossary/#layout) des entrées, `templates.default.layout` |
| Accueil et listes des entrées | Layout des index, `templates.default.index` |
| Seulement l’accueil | [Layout d’accueil](/fr/cookbook/change-the-home-page/), `templates.custom.index.root` |
| Une collection ou une entrée précise | [Règles de `templates.custom`](/fr/reference/template-context/#choix-du-layout) |
| Élément réutilisé, comme le lecteur audio | [Partial](/fr/reference/glossary/#partial) appelé par le layout, dans `partial/` |
| Couleurs, polices, scripts | [Assets du thème](/fr/themes/theme-assets/), `templates.assets.dir` |

| Chemin ou appel | Fichier avec `templates.root = "_templates"` |
| --- | --- |
| `templates.default.layout = "layout/entry.hbs"` | `_templates/layout/entry.hbs` |
| `{{> blocks}}` | `_templates/partial/blocks.hbs` |

## Titre et description

Layout d’une entrée

```hbs
<h1>{{displayName entry}}</h1>
{{#if entry.description}}
  <p>{{entry.description}}</p>
{{/if}}
```

[`displayName`](/fr/reference/template-helpers/#noms-et-valeurs) · `name.webt` ou nom du dossier sans numéro. [Expressions dans une boucle](/fr/reference/handlebars/#champs-d-une-entree)

## Mention « Brouillon »

Dans une cartouche, placez cette mention près du titre de l’entrée. Elle s’affiche pendant **Test**. **Générer** exclut les [brouillons](/fr/features/draft-ignore-and-unlisted/).

```hbs
{{#if entry.isDraft}}<strong>Brouillon</strong>{{/if}}
```

Dans `{{#each entries}}` · `{{#if isDraft}}Brouillon{{/if}}`
