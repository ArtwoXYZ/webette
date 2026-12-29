# Configuration du site

Le fichier `webette.config.ts` se trouve à la racine du site. Il exporte un objet que webette recharge à chaque génération. Ce fichier peut exécuter du code. Relisez-le si vous l’avez reçu avec un site ou une extension.

Voici un exemple complet pour un site en anglais avec un dossier `Posts` et cinq fichiers de mise en page. Adaptez les noms des fichiers à votre site.

```ts
export default {
  site: {
    title: "At the pier",
    lang: "en",
    url: "https://example.org",
    author: "Cam",
  },
  templates: {
    root: "_templates",
    default: {
      wrapper: "wrapper/wrapper.hbs",
      layout: "layout/post.hbs",
      index: "layout/index.hbs",
      notFound: "layout/not-found.hbs",
      accessForbidden: "layout/access-forbidden.hbs",
    },
  },
  sorting: { entries: { type: "updated", order: "desc" } },
  markdown: { externalLinks: false },
  tags: { generatePages: false },
};
```

## Site et collections

Les modèles retrouvent l’objet `site` sous le même nom. À défaut d’indication, webette choisit `My Webette site` pour le titre et `en` pour la langue. Les champs supplémentaires sont aussi accessibles dans les modèles. Gardez les mots de passe et les jetons d’accès hors de ces données et des fichiers exportés.

Avec `collections`, vous pouvez modifier une rubrique sans renommer son dossier. Indiquez le chemin relatif dans `path` ou utilisez ce chemin comme clé. Un `name` personnalisé influence le nom court par défaut. Pour changer seulement le titre affiché, utilisez [name.webt](/fr/features/names-and-descriptions/).

```ts
collections: {
  letters: { path: "01 Posts", name: "Letters", slug: "letters" },
},
```

## Ordre et mots-clés

Donnez à `sorting.type` la valeur `name`, `created` ou `updated` et à `sorting.order` la valeur `asc` ou `desc`. Par défaut, webette classe les noms par ordre croissant, en commençant par les préfixes numériques. Vous pouvez appliquer un tri distinct à `collections`, `entries` ou `blocks`. Si vous reprenez d’anciens articles, consultez [Mots-clés et dates](/fr/features/tags-and-dates/).

Avec `tags.generatePages` à `false`, les mots-clés restent dans les données sans créer de pages. Quand vous activez la génération de ces pages, `tags.pages` permet de choisir séparément `siteIndex`, `siteTag`, `collectionIndex` et `collectionTag`. Vérifiez que les liens correspondent aux pages demandées.

## Modèles et ressources

Les chemins de `templates.default` partent de `templates.root`. Pour copier les ressources du modèle, ajoutez `templates.assets`. La valeur `{ dir: "assets", publicBase: "/assets" }` donne par exemple une base publique à la [fonction asset](/fr/reference/template-helpers/). Le champ `templates.custom` réserve certains modèles à des pages précises. Consultez [Les données dans un modèle](/fr/reference/template-context/) et [Changer la page d’accueil](/fr/cookbook/change-the-home-page/).

## Textes et médias

- `markdown.treatTxtAsMarkdown` indique comment lire les fichiers `.txt`.
- `markdown.headingShift` décale les niveaux de titre. Relisez le plan de la page après tout changement.
- `markdown.externalLinks` à `false` laisse les liens externes dans l’onglet courant.
- `markdown.remarkPlugins` accepte des extensions de remark pour le traitement du Markdown. Installez les paquets nécessaires pour que Bun les trouve.
- `images`, `audio` et `video` règlent le traitement des [médias](/fr/reference/media-settings/).

## Extensions

Indiquez un dossier avec `plugins: { dir: "_plugins" }` ou donnez la liste des fichiers à charger. Les clés de `pluginConfig` correspondent aux identifiants des extensions. Le guide [Écrire une extension](/fr/reference/write-a-plugin/) propose des exemples à essayer.

## Si la génération s’arrête

En l’absence de fichier, webette utilise les réglages par défaut. Si le fichier est illisible ou s’il n’exporte pas d’objet par défaut, la génération s’arrête. Corrigez le fichier et relancez-la. Si une valeur semble sans effet, vérifiez les [réglages du site](/fr/reference/site-settings/).
