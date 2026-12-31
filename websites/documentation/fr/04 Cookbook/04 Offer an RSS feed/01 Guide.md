# Proposer un flux RSS

Un flux RSS permet à vos lecteurs de recevoir les nouvelles entrées dans leur lecteur de flux. Le plugin RSS de webette écrit le fichier `feed.xml` à chaque build.

Le flux de cet exemple contient **jusqu’à douze entrées** de **Ma collection**. Si vous avez suivi le cours avec une seule entrée, le flux contiendra un seul élément.

Le plugin classe les entrées par date de création (`createdAt`), de la plus récente à la plus ancienne. À date égale, il les départage par adresse. Corriger le texte d’une ancienne entrée ne la fait donc pas remonter.

## Préparer le site

1. Renseignez [l’adresse publique du site](/fr/features/sitemap-and-server-settings/#adresse-publique). Pour un exercice local, utilisez `https://example.org` et pensez à la remplacer avant de publier.
2. Ajoutez [un résumé à Mon entrée](/fr/features/names-and-descriptions/#ajouter-une-description). Le [plugin](/fr/reference/glossary/#plugin) lit `description.webt`.
3. Arrêtez l’aperçu. Décompressez [le ZIP du plugin RSS](https://hub.webette.org/assets/downloads/plugin-rss.zip) **en dehors du site**. [Vérifiez la provenance, le README et le code](/fr/features/plugins/#installer-un-plugin).
4. Si vous faites confiance au plugin, placez le dossier `rss` dans `_plugins`. Vous obtenez `_plugins/rss/rss.js` et son `README.md`. Si webette charge tout le dossier `_plugins`, cette étape suffit à activer le plugin au prochain build.

## Choisir les entrées du flux

Voici les deux champs à ajouter après `export default {` dans `webette.config.ts` pour un site sans autre plugin.

Si `plugins` est déjà une liste, ajoutez-y le chemin de RSS. Si webette détecte les plugins du dossier, conservez ce réglage. Dans les deux cas, ajoutez `rss` aux options de `pluginConfig`.

```ts
"plugins": ["_plugins/rss/rss.js"],
"pluginConfig": { "rss": { "collections": ["ma-collection"], "limit": 12 } },
```

`ma-collection` est le [slug](/fr/reference/glossary/#slug) de la collection, celui qui figure dans `/ma-collection/`.

Sans `collections`, le flux réunit toutes les collections et les entrées à la racine. Avec une sélection, `includeRoot: true` ajoute les entrées hors collection.

`limit` va de 1 à 500 et vaut 20 par défaut.

> [!NOTE]
> **Un brouillon publié aujourd’hui peut manquer au flux.** Si l’entrée a gardé sa date de janvier et que douze entrées plus récentes la précèdent, elle arrive trop loin dans la liste. Vérifiez sa [date de création dans le modèle local](/fr/reference/model-and-history/#suivre-une-modification). Pour la fixer au jour de la publication, utilisez le [plugin de dates](/fr/features/tags-and-dates/#fixer-une-date).

Dans `_templates/wrapper/wrapper.hbs`, placez cette ligne juste avant `</head>` pour que les lecteurs RSS repèrent le flux à partir de la page.

```html
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS">
```

## Vérifier le flux

Cliquez sur **Générer** et ouvrez `_public/feed.xml` dans un éditeur de texte. Sous `<item>`, repérez le titre de l’entrée et son adresse complète. Pour l’exercice, c’est `https://example.org/ma-collection/mon-entree/`. Vous retrouverez aussi le résumé sous `<description>` si l’entrée en possède un. Sinon, le plugin omet cette balise.

L’adresse sert aussi d’identifiant permanent. Un changement d’adresse peut faire apparaître une entrée comme nouvelle.

Les brouillons et les entrées marquées `unlisted.webt` sont exclus du flux. Le plugin produit un fichier en local. Après [publication du site](/fr/cookbook/publish-a-folder/#preparer-une-copie), ouvrez `/feed.xml` sur votre domaine et ajoutez cette adresse à un lecteur RSS.
