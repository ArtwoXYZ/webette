# menu et navigation.webt

| Source du menu | Accès aux liens |
| --- | --- |
| Organisation des dossiers | `items` dans `{{#menu}}` |
| Bloc `navigation.webt` dans une entrée ou un index | `content.data.items` dans le bloc |

## Menu automatique

Dans le wrapper ou un layout, avec le [partial des liens](#rendu-des-liens).

```hbs
{{#menu}}
  {{> navigation-items items=items}}
{{/menu}}
```

| Champ | Valeur |
| --- | --- |
| `items` | Liste des liens de premier niveau |
| `entry`, `collection`, `current` | Contexte de navigation |
| `currentCollectionItem` | Élément de la collection courante si elle figure au menu |
| `isCurrent`, `isActive` sur un élément | Page courante, branche active |

**Ordre** — À un même niveau, webette mélange entrées et collections si les deux [tris](/fr/reference/site-configuration/#tri) se font par nom dans le même sens et qu’au moins un dossier est numéroté. En ordre croissant, les numéros passent avant les autres noms. Sinon, webette regroupe les entrées avant les collections.

## Liste manuelle

**`navigation.webt`**

```navigation
name: Menu
- title: Informations pratiques
  - collection: Infos
    - title: Heures d’ouverture, entry: Horaires
```

| Syntaxe | Rôle |
| --- | --- |
| `name:` | Nom du menu, dans `content.data.name`. Première valeur non vide |
| `-` | Nouvel élément, dans l’ordre des lignes |
| Deux espaces de retrait | Niveau supplémentaire |
| `title:` | Libellé de la cible ou titre de groupe sans lien |
| `collection:` | Nom ou slug de la collection |
| `entry:` | Nom ou slug de l’entrée dans la collection parente la plus proche. À la racine, entrée hors collection |

Sans liste, le fichier reprend le menu automatique. Pour le limiter à la collection courante, utilisez `mode: collection`. `current` peut être remplacé par le nom d’une collection.

```navigation
name: Dans cette collection
mode: collection
collection: current
hide collections: true
```

## Options et filtres

Placez les options avant le premier élément de `navigation.webt` ou dans l’appel du helper, par exemple `{{#menu hideEntries=true}}`.

| Dans `navigation.webt` | Dans `menu` | Effet |
| --- | --- | --- |
| `hide collections: true` | `hideCollections=true` | Remonte les entrées d’un niveau. |
| `hide entries: true` | `hideEntries=true` | Conserve les collections seules. |
| `collections link: false` | `collectionsLink=false` | Le partial affiche le titre des collections sans lien. |
| `entries link: false` | `entriesLink=false` | Le partial affiche le titre des entrées sans lien. |
| `exclude collections: infos` | `excludeCollections="infos"` | Retire une collection. Séparez plusieurs slugs par des virgules. |
| `exclude entries: infos/horaires` | `excludeEntries="infos/horaires"` | Retire cette entrée. Un slug sans collection vise toutes ses occurrences. |
| `include drafts: false` | `includeDrafts=false` | Retire les brouillons du menu en aperçu. |
| `include unlisted: true` | `includeUnlisted=true` | Inclut les entrées marquées `unlisted.webt`. À réserver aux listes qui doivent les montrer. |

Les filtres s’appliquent aussi aux listes manuelles. Les liens écrits en [Markdown](/fr/features/augmented-markdown/#lier-deux-pages) restent indépendants du menu.

## Rendu des liens

Le partial parcourt `items` puis les sous-listes `children`. Il respecte `link: false` et signale la page courante avec `aria-current`.

**`partial/navigation-items.hbs`**

```hbs
<ul>
  {{#each items}}
    <li>
      {{#if route}}{{#unless (eq link false)}}
        <a href="{{route}}"{{#if isCurrent}} aria-current="page"{{/if}}>
      {{/unless}}{{/if}}
      {{#if title}}{{title}}{{else if entry}}{{displayName entry}}{{else}}{{displayName collection}}{{/if}}
      {{#if route}}{{#unless (eq link false)}}</a>{{/unless}}{{/if}}
      {{#if children}}{{> navigation-items items=children}}{{/if}}
    </li>
  {{/each}}
</ul>
```

## Afficher un bloc navigation

Dans le layout d’entrée ou d’index, avec le même partial. Pour respecter la position du fichier parmi les blocs, intégrez la condition à la boucle du thème.

```hbs
{{#each blocks}}
  {{#if (eq type "navigation")}}
    <nav aria-label="{{#if content.data.name}}{{content.data.name}}{{else}}Navigation{{/if}}">
      {{> navigation-items items=content.data.items}}
    </nav>
  {{/if}}
{{/each}}
```
