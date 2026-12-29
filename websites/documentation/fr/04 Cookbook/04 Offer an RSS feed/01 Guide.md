# Proposer un flux RSS

L’extension RSS travaille sur votre ordinateur. Elle crée un fichier XML à côté des pages. Partez de la [cartouche Blog](/fr/concept/learn-more/) et téléchargez l’[extension RSS au format ZIP](https://tangled.org/artwo.xyz/webette/raw/dev/websites/hub.webette.org/_templates/assets/downloads/plugin-rss.zip).

## Installez l’extension

Décompressez l’archive dans le dossier `_plugins` du site. Vous devez retrouver `_plugins/rss/rss.js` et `_plugins/rss/README.md`. Lisez-les avant d’activer l’extension.

Dans **Réglages → Réglages du site → Informations du site**, indiquez l’adresse publique complète. C’est elle qui permettra d’ouvrir les liens dans un lecteur de flux.

## Choisissez les billets

Ajoutez ces lignes juste après `export default {` dans `webette.config.ts`. Conservez les autres champs. Si vous utilisez déjà des extensions, complétez la liste existante.

```ts
plugins: ["_plugins/rss/rss.js"],
pluginConfig: { rss: { collections: ["posts"], limit: 12 } },
```

Pour que les lecteurs de flux repèrent le fichier, placez cette ligne juste avant `</head>` dans `_templates/wrapper/wrapper.hbs`.

```html
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS">
```

## Vérifiez le flux

Générez le site et ouvrez `_public/feed.xml` dans un éditeur de texte. Retrouvez un billet récent et vérifiez que son lien commence par l’adresse publique. Cherchez son résumé tiré de `description.webt`. La page **About**, les brouillons et les billets hors menu ne doivent pas apparaître. Emportez `feed.xml` avec le reste du site quand vous [le mettrez en ligne](/fr/cookbook/publish-a-folder/).
