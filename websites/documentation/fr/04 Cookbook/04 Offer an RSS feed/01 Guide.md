# Proposer un flux RSS

Un flux RSS permet à vos lecteurs de recevoir les nouvelles entrées dans leur lecteur de flux. Le plugin RSS de webette écrit le fichier `feed.xml` à chaque build.

Dans cet exemple, le flux contient les douze dernières entrées de **Ma collection**. Adaptez ce nom et l’adresse du site à votre projet.

## Préparer le site

1. Renseignez [l’adresse publique du site](/fr/features/sitemap-and-server-settings/#adresse-publique). Pour un exercice local, utilisez `https://example.org` et pensez à la remplacer avant de publier.
2. Ajoutez [un résumé à Mon entrée](/fr/features/names-and-descriptions/#ajouter-une-description). Le [plugin](/fr/reference/glossary/#plugin) lit `description.webt`.
3. Décompressez le [ZIP du plugin RSS](https://hub.webette.org/assets/downloads/plugin-rss.zip) dans `_plugins`. Vous devez avoir `_plugins/rss/rss.js` et son `README.md`. [Vérifiez le plugin](/fr/features/plugins/#installer-un-plugin).

## Choisir les entrées du flux

Ajoutez ces deux champs dans `webette.config.ts` après `export default {`. Si le site charge déjà des plugins, complétez les clés existantes.

```ts
plugins: ["_plugins/rss/rss.js"],
pluginConfig: { rss: { collections: ["ma-collection"], limit: 12 } },
```

`ma-collection` est le [slug](/fr/reference/glossary/#slug) de la collection, celui qui figure dans `/ma-collection/`.

Sans `collections`, le flux réunit toutes les collections et les entrées à la racine. Avec une sélection, `includeRoot: true` ajoute les entrées hors collection.

`limit` va de 1 à 500 et vaut 20 par défaut.

Dans `_templates/wrapper/wrapper.hbs`, placez cette ligne juste avant `</head>` pour que les lecteurs RSS repèrent le flux à partir de la page.

```html
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS">
```

## Vérifier le flux

Cliquez sur **Générer** et ouvrez `_public/feed.xml` dans un éditeur de texte. Cherchez **Mon entrée**, son résumé et `https://example.org/ma-collection/mon-entree/` si vous avez gardé l’adresse d’exercice.

L’adresse sert aussi d’identifiant permanent. Un changement d’adresse peut faire apparaître une entrée comme nouvelle.

Les brouillons et les entrées marquées `unlisted.webt` sont exclus du flux. Le plugin produit un fichier en local. Après [publication du site](/fr/cookbook/publish-a-folder/#preparer-une-copie), ouvrez `/feed.xml` sur votre domaine et ajoutez cette adresse à un lecteur RSS.
