# webette.config.ts

À la racine du site, `webette.config.ts` exporte un objet TypeScript. Un fichier absent laisse les valeurs par défaut. Une erreur de syntaxe ou un export invalide interrompt la génération.

> [!WARNING]
> Le moteur exécute ce fichier. Vérifiez le code d’un site reçu avant de lancer un aperçu ou une génération.

## Fichier minimal

Configuration pour un thème dans `_templates/` avec cinq templates et sans pages de tags.

```ts
export default {
  "site": { "title": "Archives", "lang": "fr" },
  "templates": {
    "root": "_templates",
    "assets": { "dir": "assets", "publicBase": "/assets" },
    "default": {
      "wrapper": "wrapper/wrapper.hbs",
      "layout": "layout/entry.hbs",
      "index": "layout/index.hbs",
      "notFound": "layout/not-found.hbs",
      "accessForbidden": "layout/access-forbidden.hbs"
    }
  },
  "tags": { "generatePages": false }
};
```

Les extraits suivants sont des propriétés de l’objet exporté. Les [cartouches](/fr/reference/cartridge-format/#configuration-du-site) exigent un objet JSON après `export default`.

## Site et collections

| Clé | Usage |
| --- | --- |
| `site.title`, `site.lang` | Valeurs par défaut `"My Webette site"` et `"en"`. Accessibles dans les templates avec `{{site.title}}` et `{{site.lang}}`. |
| `site.url` | [Adresse publique du site](/fr/features/sitemap-and-server-settings/#adresse-publique), par exemple `"https://example.org"`. |
| `site.icons.source` | Image source du favicon, par exemple `"_templates/assets/icone.png"`. Le chemin part du dossier du site. Insérez `{{{iconsHead}}}` dans le [wrapper](/fr/reference/template-context/#wrapper). |
| `site.social.image` | Adresse publique de l’image de partage, par exemple `"/assets/partage.jpg"`. Dans `<head>`, [`{{renderSocialHead}}`](/fr/reference/template-helpers/#document-html) utilise `site.url` pour compléter l’adresse. |
| `site.publicModel` | `false` par défaut. Avec `true`, le thème peut lire le [modèle public](/fr/reference/model-and-history/#le-modele-public) dans `/webette.json`. La [case à cocher de la console](/fr/reference/site-settings/#recherche-et-filtres) règle cette même option. |
| `site.author` et champs personnels | Disponibles dans les templates. Gardez les mots de passe et jetons hors du modèle. |
| `collections` | Règles par dossier. La clé ou son champ `path` correspond au chemin relatif avec son préfixe numérique éventuel. |

```ts
"collections": {
  "infos": {
    "path": "01 Infos",
    "name": "Infos",
    "slug": "infos",
    "route": "archives"
  }
},
```

| `collections.infos` | Usage |
| --- | --- |
| `path` | Dossier source, numéro compris. Par défaut, la clé de la règle |
| `name` | Nom de la collection |
| `slug` | Clé utilisée par le tri et les layouts |
| `route` | Segment d’adresse facultatif qui remplace le slug dans l’URL |

Cette règle donne `/archives/` à la collection et `/archives/horaires/` à l’entrée `01 Horaires`. Les entrées n’ont pas de règle `route` individuelle. Pour modifier uniquement un titre, utilisez [`name.webt`](/fr/features/names-and-descriptions/).

## Tri

| `sorting` | Valeurs | Défaut |
| --- | --- | --- |
| `type` | `"name"`, `"created"`, `"updated"` | `"name"` |
| `order` | `"asc"`, `"desc"` | `"asc"` |
| `collections`, `entries`, `blocks` | `{ type, order }` par niveau | Tri général |
| `entries.custom` | Règles par `collection` (slug) | `[]` |
| `blocks.custom` | Règles par `collection` ou `entry` | `[]` |

Dans la collection `Infos`, les entrées modifiées le plus récemment apparaissent en premier.

```ts
"sorting": {
  "entries": {
    "custom": [{ "collection": "infos", "type": "updated", "order": "desc" }]
  }
},
```

## Templates et assets

Les chemins de `templates.default` et `templates.custom` partent de `templates.root`. Les valeurs ci-dessous sont celles du moteur en l’absence de configuration.

| Clé dans `templates` | Défaut | Rôle |
| --- | --- | --- |
| `root` | `templates` | Dossier du thème |
| `default.wrapper` | `wrapper/wrapper.hbs` | Document HTML |
| `default.layout` | `layout/post.hbs` | Entrée |
| `default.index` | `layout/index.hbs` | Accueil et collections |
| `default.notFound` | `layout/not-found.hbs` | `404.html` |
| `default.accessForbidden` | `layout/access-forbidden.hbs` | Accès refusé |

- `templates.custom` — [Layout d’une page ou d’une collection](/fr/reference/template-context/#choix-du-layout).
- `templates.assets.dir`, `templates.assets.publicBase` — [Dossier à copier et préfixe public](/fr/themes/theme-assets/).

## Markdown et médias

| Clé | Défaut | Rôle |
| --- | --- | --- |
| `markdown.treatTxtAsMarkdown` | `true` | Lire les `.txt` en Markdown |
| `markdown.headingShift` | `0` | Décaler les titres. Avec `1`, `#` donne `<h2>` |
| `markdown.externalLinks` | `true` | Ouvrir les liens externes dans un nouvel onglet |
| `markdown.remarkPlugins` | `[]` | Transformations avant le rendu HTML |

[`images`, `audio`, `video`](/fr/reference/media-settings/) — Formats, variantes et dossiers de sortie.

### Transformer le Markdown avec remark

Pour ajouter une flèche devant chaque titre de niveau 2, déclarez cette fonction avant `export default`.

```ts
function sectionTitles() {
  return (tree: any) => {
    for (const node of tree.children) {
      if (node.type === "heading" && node.depth === 2) {
        node.children.unshift({ type: "text", value: "→ " })
      }
    }
  }
}
```

Dans l’objet exporté, `markdown: { remarkPlugins: [sectionTitles] }` active la fonction. Chaque élément du tableau peut aussi être une paire `[fonction, options]`.

### Transformer les titres dans une cartouche

Dans une cartouche de format 2, le hook [`transformBlock`](/fr/reference/write-a-plugin/#transformblock) du plugin peut appliquer la même transformation. La configuration du site reste un objet JSON.

```js
transformBlock(block, ctx) {
  if (!ctx.readContent || !block.content?.ast) return
  for (const node of block.content.ast.children) {
    if (node.type === "heading" && node.depth === 2) {
      node.children.unshift({ type: "text", value: "→ " })
    }
  }
},
```

## Tags

| Clé | Défaut | Effet |
| --- | --- | --- |
| `tags.enabled`, `tags.generatePages` | `true` | L’une ou l’autre à `false` désactive les pages. `entry.tags` reste disponible |
| `tags.pages.siteIndex`, `tags.pages.siteTag` | `true` | Index et pages de tags du site |
| `tags.pages.collectionIndex`, `tags.pages.collectionTag` | `true` | Index et pages de tags par collection |
| `tags.scopedLinks` | `true` | `tagRoute` privilégie la collection courante si `collectionTag` est actif |

[Layouts de tags et liens](/fr/developers/tags-in-templates/)

## Plugins

[`plugins`](/fr/reference/write-a-plugin/#charger-un-plugin) accepte une liste de chemins ou `{ "dir": "_plugins" }`. [`pluginConfig`](/fr/plugins/plugin-settings/) regroupe les options par identifiant de plugin.

## Priorité des réglages

Pour une même option, la première valeur définie l’emporte.

1. [Option de la commande en cours](/fr/reference/command-line/)
2. [`webette.settings.json`](/fr/reference/site-settings/) · Réglage enregistré dans la console
3. `webette.config.ts` · Configuration du site
4. [`webette.tool.ts`](/fr/reference/tool-configuration/) · Réglages de l’outil
5. Valeurs internes du moteur
