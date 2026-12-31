# webette.config.ts

`webette.config.ts` décrit un site. Il associe ses templates aux pages, active les plugins et détermine comment classer les entrées. Ce fichier se trouve à la racine du site, à côté des dossiers de contenu.

> [!WARNING]
> Le moteur charge ce fichier TypeScript à chaque [build](/fr/reference/glossary/#build). Il peut exécuter du code sur votre ordinateur. Lisez-le avant de lancer un site reçu de quelqu’un.

## Fichier minimal

Le fichier exporte un objet par défaut. Cet exemple utilise un thème rangé dans `_templates`. Chaque chemin de `default` doit correspondre à un fichier de votre thème.

Pour créer ces fichiers en partant de zéro, suivez [la deuxième leçon de développement](/fr/developers/first-site/).

```ts
export default {
  site: { title: "Mon site", lang: "fr" },
  templates: {
    root: "_templates",
    assets: { dir: "assets", publicBase: "/assets" },
    default: {
      wrapper: "wrapper/wrapper.hbs",
      layout: "layout/entry.hbs",
      index: "layout/index.hbs",
      notFound: "layout/not-found.hbs",
      accessForbidden: "layout/access-forbidden.hbs",
    },
  },
  tags: { generatePages: false },
};
```

Les extraits suivants sont des **champs de cet objet**. Remplacez la clé correspondante si elle existe.

> [!NOTE]
> Pour [distribuer le site en cartouche](/fr/reference/cartridge-format/#configuration-du-site), écrivez l’objet après `export default` en JSON, avec des guillemets doubles autour des clés et sans virgule finale. L’application peut ainsi vérifier les chemins sans exécuter le fichier.

## Site et collections

| Clé | Usage |
| --- | --- |
| `site.title`, `site.lang` | Valeurs par défaut `"My Webette site"` et `"en"`. Accessibles dans les templates avec `{{site.title}}` et `{{site.lang}}`. |
| `site.url` | [Adresse publique du site](/fr/features/sitemap-and-server-settings/#adresse-publique), par exemple `"https://example.org"`. |
| `site.author` et champs personnels | Disponibles dans les templates. Gardez les mots de passe et jetons hors du modèle. |
| `collections` | Règles par dossier. La clé ou son champ `path` correspond au chemin relatif avec son préfixe numérique éventuel. |

Pour servir le dossier `Ma collection` à l’adresse `/journal/`, donnez-lui un nom et un slug explicites. Les adresses de ses entrées changent aussi. Pour modifier uniquement un intitulé, utilisez [`name.webt`](/fr/features/names-and-descriptions/#changer-le-titre).

```ts
collections: {
  journal: { path: "Ma collection", name: "Journal", slug: "journal" },
},
```

Pour choisir une autre adresse sans toucher au slug, ajoutez `route: "archives"` à la règle de `journal`. La collection garde le slug `journal` et passe à `/archives/`. Donner aussi `route: "archives"` à une autre collection au même niveau créerait un conflit.

Pour une **entrée**, il n’existe pas de champ `route` à régler dans ce fichier. Son adresse suit celle de sa collection et le [slug de son dossier](/fr/reference/names-and-addresses/#calcul-du-slug). Ainsi `01 Mon entrée` est maintenant à `/archives/mon-entree/`.

## Tri

`sorting.type` vaut `"name"`, `"created"` ou `"updated"`. `sorting.order` vaut `"asc"` ou `"desc"`.

Par défaut, le tri suit le nom en ordre croissant, préfixes numériques compris. `sorting.collections`, `sorting.entries` et `sorting.blocks` permettent de régler séparément chaque niveau.

Pour afficher les entrées les plus récemment modifiées en premier, ciblez uniquement `entries`. Les blocs de chaque entrée garderont leur ordre. Dans cet exemple, la collection a pour slug `ma-collection`. Si vous avez choisi `journal` plus haut, reprenez ce slug ici.

```ts
sorting: {
  entries: {
    custom: [{ collection: "ma-collection", type: "updated", order: "desc" }],
  },
},
```

Une règle `entries.custom` cible une collection. Une règle `blocks.custom` peut aussi cibler une entrée avec `entry`. Pour maîtriser les dates, [fixez la date de publication](/fr/features/tags-and-dates/#fixer-une-date).

## Templates et assets

Les chemins de `default` sont relatifs à `templates.root`. Sans configuration du site, le moteur cherche son dossier de templates par défaut, `templates`.

[Le fichier minimal](#fichier-minimal) utilise `_templates`. Son `wrapper` contient le document HTML, `layout` affiche les entrées, `index` les listes. `notFound` correspond à une page introuvable et `accessForbidden` à un accès refusé.

`templates.assets` copie le contenu de `_templates/assets`. Le [helper `asset`](/fr/reference/template-helpers/#images-et-assets) utilise `publicBase` pour former les URL. `templates.custom` [affecte un layout à un index ou à une entrée](/fr/reference/template-context/#choix-du-layout).

## Markdown et médias

| Clé | Usage |
| --- | --- |
| `markdown.treatTxtAsMarkdown` | Avec `true`, traite aussi les fichiers `.txt` comme du Markdown. |
| `markdown.headingShift` | Décale les niveaux de titre. Avec `1`, `#` donne `<h2>`. |
| `markdown.externalLinks` | `true` par défaut. Les liens externes s’ouvrent dans un nouvel onglet. Avec `false`, ils restent dans l’onglet courant. |
| `markdown.remarkPlugins` | Tableau de plugins remark. Vide par défaut. |
| `images`, `audio`, `video` | [Formats, tailles et dossiers de sortie](/fr/reference/media-settings/#images). |

### Transformer le Markdown avec remark

Un plugin remark modifie le texte au moment où webette le lit, avant le rendu du HTML. Par exemple, cette fonction ajoute une flèche au début de chaque intertitre de niveau 2 du bloc. Placez-la avant `export default` dans un site ordinaire.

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

Dans l’objet exporté, ajoutez `markdown: { remarkPlugins: [sectionTitles] }`. Si le champ `markdown` existe déjà, complétez-le. Avec `## Mon intertitre`, vous devez voir **→ Mon intertitre**. Le fichier source reste intact.

Un plugin importé s’utilise de la même façon. Pour lui passer des options, fournissez une paire `[fonction, options]` dans le tableau. La configuration d’une [cartouche](/fr/reference/cartridge-format/#configuration-du-site) doit rester lisible comme du JSON. Elle ne peut contenir ni fonction ni import.

## Tags

Par défaut, webette génère les pages de tags. Si votre thème ne fournit pas encore [les deux layouts de tags](/fr/developers/tags-in-templates/#creer-les-pages-de-tags), choisissez `tags.generatePages: false`. Les tags restent disponibles dans `entry.tags`.

Les quatre options de `tags.pages` valent `true` par défaut. `siteIndex` et `siteTag` contrôlent l’index global et la page de chaque tag. `collectionIndex` et `collectionTag` font de même dans chaque collection. `tags.enabled: false` ou `tags.generatePages: false` coupe l’ensemble de ces pages.

Par défaut, `tagRoute` utilise la collection en cours quand `collectionTag` est actif. `tags.scopedLinks: false` ou `collectionTag: false` donne la priorité aux adresses globales. [Accordez le template aux pages générées](/fr/developers/tags-in-templates/#choisir-la-destination-des-liens).

## Plugins

`plugins` prend un tableau de chemins ou un objet `{ dir: "_plugins" }`. Les clés de `pluginConfig` correspondent aux identifiants des plugins. [Installer un plugin](/fr/features/plugins/#installer-un-plugin) explique comment choisir et vérifier ce code.

## Priorité des réglages

Un fichier absent laisse les valeurs par défaut. Une erreur de syntaxe ou un export invalide interrompt le build.

Si un changement reste sans effet, vérifiez les [choix enregistrés par l’application](/fr/reference/site-settings/#ou-sont-enregistres-mes-choix). Pour le port ou le dossier de sortie, consultez la [configuration de l’outil](/fr/reference/tool-configuration/#quel-fichier-est-lu).

Par exemple, `site.title` vaut « Mon site » ici et « Mes semis » dans `webette.settings.json`. Le template affiche **Mes semis**. Remettre le titre par défaut dans l’application lui rend la valeur **Mon site**.

Pour le port, la première valeur vient de `webette.tool.ts`. S’il indique `4173` et que l’application a enregistré `4200`, **Test** demande `4200`. La commande `serve ../mon-site --port 4300` demande `4300` pour ce lancement. Le prochain **Test** demandera à nouveau `4200`.
