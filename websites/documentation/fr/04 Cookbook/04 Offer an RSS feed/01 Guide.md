# Proposer un flux RSS

Avec un flux RSS, vos lecteurs peuvent s’abonner aux nouvelles entrées de votre site. Chaque fois que vous générez le site, le plugin RSS de webette met à jour un fichier, `feed.xml`. C’est à l’adresse de ce fichier que vos lecteurs s’abonnent.

Vous allez proposer les **douze entrées les plus récentes** de **Ma collection**. Si votre collection en compte moins de douze, le flux les reprend toutes. Avec la cartouche **Mon site**, vous y trouverez donc une seule entrée, **Mon entrée**.

Le plugin classe les entrées par date de création (`createdAt`), de la plus récente à la plus ancienne. À date égale, il les départage par adresse. Corriger le texte d’une ancienne entrée ne la fait donc pas remonter.

## Préparer le site

1. Renseignez [l’adresse publique du site](/fr/features/sitemap-and-server-settings/#adresse-publique). Pour un exercice local, utilisez `https://example.org` et pensez à la remplacer avant de publier.
2. Ajoutez [un résumé à Mon entrée](/fr/features/names-and-descriptions/#ajouter-une-description). Le [plugin](/fr/reference/glossary/#plugin) lit `description.webt`.
3. Arrêtez l’aperçu. Décompressez [le ZIP du plugin RSS](https://hub.webette.org/assets/downloads/plugin-rss.zip) **en dehors du site**. [Vérifiez la provenance, le README et le code](/fr/features/plugins/#installer-un-plugin).
4. Si vous faites confiance au plugin, placez le dossier `rss` dans `_plugins`. Vous obtenez `_plugins/rss/rss.js` et son `README.md`. Si webette charge tout le dossier `_plugins`, il activera le plugin à la prochaine génération.

## Choisir les entrées du flux

Le plugin lit les titres, résumés, tags, dates et adresses dans le [modèle public](/fr/reference/model-and-history/#le-modele-public). Vous pouvez laisser la case de partage décochée. Les lecteurs du flux reçoivent `feed.xml`, même si vous ne publiez pas `webette.json`.

Voici les deux champs à ajouter après `export default {` dans `webette.config.ts` pour un site sans autre plugin.

Si `plugins` est déjà une liste, ajoutez-y le chemin de RSS. Si webette détecte les plugins du dossier, conservez ce réglage. Dans les deux cas, ajoutez `rss` aux options de `pluginConfig`.

```ts
"plugins": ["_plugins/rss/rss.js"],
"pluginConfig": { "rss": { "collections": ["ma-collection"], "limit": 12 } },
```

`ma-collection` est le [slug](/fr/reference/glossary/#slug) de la collection, celui qui figure dans `/ma-collection/`.

Sans `collections`, le flux reprend les entrées de toutes les collections et les entrées hors collection. Si vous avez choisi certaines collections, ajoutez `includeRoot: true` pour inclure aussi les entrées hors collection.

`limit` va de 1 à 500 et vaut 20 par défaut.

> [!NOTE]
> **Votre entrée manque dans le flux ?** Une entrée générée en janvier et mise en ligne en mars garde sa [date de création de janvier](/fr/reference/model-and-history/#suivre-une-modification). Si douze entrées sont plus récentes, le flux ne la reprend pas. Pour choisir une date, utilisez le [plugin de dates](/fr/features/tags-and-dates/#fixer-une-date).

Dans `_templates/wrapper/wrapper.hbs`, placez cette ligne juste avant `</head>` pour que les lecteurs RSS repèrent le flux à partir de la page.

```html
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS">
```

## Vérifier le flux

Cliquez sur **Générer** et ouvrez `_public/feed.xml` dans un éditeur de texte. Sous `<item>`, repérez le titre de l’entrée et son adresse complète. Pour l’exercice, c’est `https://example.org/ma-collection/mon-entree/`. Vous retrouverez aussi le résumé sous `<description>` si l’entrée en possède un. Sinon, le plugin omet cette balise.

L’adresse sert aussi d’identifiant permanent. Un changement d’adresse peut faire apparaître une entrée comme nouvelle.

Les brouillons et les entrées marquées `unlisted.webt` sont exclus du flux. Le plugin produit un fichier en local. Après [publication du site](/fr/cookbook/publish-a-folder/), ouvrez `/feed.xml` sur votre domaine et ajoutez cette adresse à un lecteur RSS.
