# webette.config.ts

Ce fichier TypeScript à la racine du site exporte un objet par défaut. webette le recharge au moment du [build](/fr/reference/glossary/#build). Comme il peut exécuter du code sur votre ordinateur, lisez-le avant de tester un site reçu de quelqu’un.

## Fichier minimal

Cette configuration suffit pour un dossier qui contient déjà le [thème du cours](/fr/developers/templates/#verifier-le-theme). Elle déclare les cinq templates pour que le build passe sans avertissement.

Pour partir d’un dossier vide, [créez d’abord les fichiers du site](/fr/developers/first-site/#installer-le-moteur).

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
> Pour [distribuer le site en cartouche](/fr/reference/cartridge-format/#configuration-du-site), écrivez l’objet après `export default` en JSON, avec des guillemets doubles autour des clés et sans virgule finale. La console peut ainsi vérifier les chemins sans exécuter le fichier.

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

## Tri

`sorting.type` vaut `"name"`, `"created"` ou `"updated"`. `sorting.order` vaut `"asc"` ou `"desc"`.

Par défaut, le tri suit le nom en ordre croissant, préfixes numériques compris. `sorting.collections`, `sorting.entries` et `sorting.blocks` permettent de régler séparément chaque niveau.

Pour montrer les entrées révisées le plus récemment en premier, sans inverser leurs paragraphes, utilisez cette règle sur le site d’origine. `ma-collection` est ici le slug de la collection.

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
| `markdown.externalLinks` | Avec `false`, les liens externes s’ouvrent dans l’onglet courant. |
| `markdown.remarkPlugins` | Plugins remark pour le traitement du Markdown. Installez les paquets nécessaires dans l’environnement du build. |
| `images`, `audio`, `video` | [Formats, tailles et dossiers de sortie](/fr/reference/media-settings/#images). |

## Tags

Avec `tags.generatePages: false`, les tags restent disponibles sur les entrées. Le moteur active leur génération par défaut. [Créez les deux layouts](/fr/features/tags-and-dates/#creer-les-pages-de-tags) avant de l’activer sur le thème du cours.

`tags.pages` accepte les booléens `siteIndex` et `siteTag` pour le site, `collectionIndex` et `collectionTag` pour chaque collection.

`tags.scopedLinks: false` privilégie les pages du site pour les liens implicites. Vérifiez que vous générez les destinations correspondantes.

## Plugins

`plugins` prend un tableau de chemins ou un objet `{ dir: "_plugins" }`. Les clés de `pluginConfig` correspondent aux identifiants des plugins. [Installer un plugin](/fr/features/plugins/#installer-un-plugin) explique comment choisir et vérifier ce code.

## Priorité des réglages

Un fichier absent laisse les valeurs par défaut. Une erreur de syntaxe ou un export invalide interrompt le build.

Si un changement reste sans effet, vérifiez les [choix enregistrés par la console](/fr/reference/site-settings/#ou-sont-enregistres-mes-choix). Pour le port ou le dossier de sortie, consultez la [configuration de l’outil](/fr/reference/tool-configuration/#quel-fichier-est-lu).
