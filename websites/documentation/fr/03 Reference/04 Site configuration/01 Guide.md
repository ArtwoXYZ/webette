# webette.config.ts

Le fichier `webette.config.ts` se trouve dans le [dossier du site](/fr/reference/glossary/#dossier-du-site), à côté de vos collections. Il permet de choisir les templates de chaque type de page, d’activer des plugins et de régler l’ordre des entrées.

> [!WARNING]
> Le moteur charge ce fichier TypeScript à chaque [génération](/fr/reference/glossary/#build). Il peut exécuter du code sur votre ordinateur. Lisez-le avant de lancer un site reçu de quelqu’un.

## Fichier minimal

Le fichier commence ici par `export default` suivi d’un objet. Dans **Mon site**, `templates.root` indique le dossier `_templates`. Les chemins de `templates.default` partent de ce dossier. Chaque chemin doit correspondre à un fichier du thème.

Pour créer ces fichiers en partant de zéro, suivez [la première leçon de développement](/fr/developers/first-site/).

```ts
export default {
  "site": { "title": "Mon site", "lang": "fr" },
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

Les exemples suivants ajoutent des **champs à cet objet**. Pour insérer un champ, placez-le juste après `export default {`, avant `"site"`. La virgule finale de l’extrait sépare les deux champs. Si la clé existe déjà, complétez sa valeur au lieu d’en ajouter une seconde.

> [!NOTE]
> Vous voulez [partager une cartouche](/fr/reference/cartridge-format/#configuration-du-site) ? Le premier exemple est déjà au bon format. Après `export default`, gardez un objet JSON avec des clés entre guillemets doubles et aucune virgule après le dernier champ de chaque objet. L’application peut ainsi vérifier les chemins sans exécuter le fichier.

## Site et collections

| Clé | Usage |
| --- | --- |
| `site.title`, `site.lang` | Valeurs par défaut `"My Webette site"` et `"en"`. Accessibles dans les templates avec `{{site.title}}` et `{{site.lang}}`. |
| `site.url` | [Adresse publique du site](/fr/features/sitemap-and-server-settings/#adresse-publique), par exemple `"https://example.org"`. |
| `site.publicModel` | `false` par défaut. Avec `true`, le thème peut lire le [modèle public](/fr/reference/model-and-history/#le-modele-public) dans `/webette.json`. La [case à cocher de la console](/fr/reference/site-settings/#recherche-et-filtres) règle cette même option. |
| `site.author` et champs personnels | Disponibles dans les templates. Gardez les mots de passe et jetons hors du modèle. |
| `collections` | Règles par dossier. La clé ou son champ `path` correspond au chemin relatif avec son préfixe numérique éventuel. |

Pour donner à `Ma collection` le titre **Journal** et l’adresse `/journal/` sans renommer son dossier, ajoutez cette règle. Les adresses de ses entrées changeront aussi. Pour modifier uniquement un intitulé, utilisez [`name.webt`](/fr/features/names-and-descriptions/#changer-le-titre).

```ts
"collections": {
  "journal": { "path": "Ma collection", "name": "Journal", "slug": "journal" }
},
```

Le champ `path` indique le dossier à lire et `name` donne son nom à la collection. Le [slug](/fr/reference/glossary/#slug), ici `journal`, sert à construire son adresse. Vous le retrouverez aussi dans les règles de tri.

Pour choisir une autre adresse sans modifier le slug, ajoutez `"route": "archives"` à cette règle. La collection garde le slug `journal` et passe à `/archives/`. Réservez cette adresse à une seule collection au même niveau.

Pour une **entrée**, il n’existe pas de champ `route` à régler dans ce fichier. Son adresse suit celle de sa collection et le [slug de son dossier](/fr/reference/names-and-addresses/#calcul-du-slug). Avec la règle ci-dessus, la page de `01 Mon entrée` se trouve à `/journal/mon-entree/`. Si vous ajoutez le champ `route`, elle passe à `/archives/mon-entree/`.

## Tri

`sorting.type` vaut `"name"`, `"created"` ou `"updated"`. `sorting.order` vaut `"asc"` ou `"desc"`.

Par défaut, le tri suit le nom en ordre croissant, préfixes numériques compris. `sorting.collections`, `sorting.entries` et `sorting.blocks` permettent de régler séparément chaque niveau.

Pour afficher les entrées les plus récemment modifiées en premier, ciblez uniquement `entries`. Les blocs de chaque entrée garderont leur ordre. Dans cet exemple, la collection a pour slug `ma-collection`. Si vous avez choisi `journal` plus haut, reprenez ce slug ici.

```ts
"sorting": {
  "entries": {
    "custom": [{ "collection": "ma-collection", "type": "updated", "order": "desc" }]
  }
},
```

Une règle `entries.custom` cible une collection. Une règle `blocks.custom` peut aussi cibler une entrée avec `entry`. Pour maîtriser les dates, [fixez la date de publication](/fr/features/tags-and-dates/#fixer-une-date).

## Templates et assets

Les chemins de `default` sont relatifs à `templates.root`. Sans configuration du site, le moteur cherche son dossier de templates par défaut, `templates`.

[Le fichier minimal](#fichier-minimal) utilise `_templates`. Son `wrapper` contient le document HTML, `layout` affiche les entrées, `index` les listes. `notFound` correspond à une page introuvable et `accessForbidden` à un accès refusé.

Dans cet exemple, `templates.assets.dir` indique à webette de copier le contenu de `_templates/assets`. Le [helper `asset`](/fr/reference/template-helpers/#images-et-assets) utilise `publicBase` pour former les URL. `templates.custom` [affecte un layout à un index ou à une entrée](/fr/reference/template-context/#choix-du-layout).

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

Un plugin remark importé s’utilise de la même façon. Pour lui passer des options, fournissez une paire `[fonction, options]` dans le tableau.

### Transformer les titres dans une cartouche

La [configuration de la cartouche](/fr/reference/cartridge-format/#configuration-du-site) ne peut contenir ni fonction ni import. Pour ajouter la même flèche, gardez la configuration du cours et modifiez le [plugin de temps de lecture](/fr/developers/plugin/#calculer-la-duree).

Dans son fichier `reading-time.js`, insérez ce [hook](/fr/reference/write-a-plugin/#transformblock) juste avant `transformEntry`.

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

À ce stade, le moteur a déjà lu le Markdown. On modifie l’arbre du bloc (`ast`) avant son rendu. Vérifiez le résultat dans la page de **Mon entrée**. Si vous préférez garder la fonction remark dans la configuration, distribuez le projet dans une archive ordinaire.

## Tags

Par défaut, webette génère les pages de tags. Si votre thème ne fournit pas encore [les deux layouts de tags](/fr/developers/tags-in-templates/#creer-les-pages-de-tags), choisissez `tags.generatePages: false`. Les tags restent disponibles dans `entry.tags`.

Les quatre options de `tags.pages` valent `true` par défaut. `siteIndex` et `siteTag` contrôlent l’index global et la page de chaque tag. `collectionIndex` et `collectionTag` font de même dans chaque collection. `tags.enabled: false` ou `tags.generatePages: false` coupe l’ensemble de ces pages.

Par défaut, `tagRoute` utilise la collection en cours quand `collectionTag` est actif. `tags.scopedLinks: false` ou `collectionTag: false` donne la priorité aux adresses globales. [Accordez le template aux pages générées](/fr/developers/tags-in-templates/#choisir-la-destination-des-liens).

## Plugins

`plugins` prend un tableau de chemins ou un objet `{ dir: "_plugins" }`. Les clés de `pluginConfig` correspondent aux identifiants des plugins. [Installer un plugin](/fr/features/plugins/#installer-un-plugin) explique comment choisir et vérifier ce code.

## Priorité des réglages

Un fichier absent laisse les valeurs par défaut. Une erreur de syntaxe ou un export invalide interrompt la génération.

Si un changement reste sans effet, vérifiez les [choix enregistrés par l’application](/fr/reference/site-settings/#ou-sont-enregistres-mes-choix). Pour le port ou le dossier de sortie, consultez la [configuration de l’outil](/fr/reference/tool-configuration/#quel-fichier-est-lu).

Si `site.title` vaut « Mon site » dans `webette.config.ts` et « Mon premier site » dans `webette.settings.json`, le template affiche **Mon premier site**. Pour retrouver **Mon site**, ouvrez **Informations du site** dans la console et choisissez **Par défaut**. Cette action rétablit tous les réglages de la rubrique.

Pour le port, la première valeur vient de `webette.tool.ts`. S’il indique `4173` et que l’application a enregistré `4200`, **Test** demande `4200`. La commande `serve "/chemin/vers/mon-site" --port 4300` demande `4300` pour ce lancement. Le prochain **Test** demandera à nouveau `4200`.
