# Proposer un flux RSS

Un flux RSS permet à une personne de suivre les nouveaux articles depuis son lecteur de flux. Dans [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), on va proposer les douze derniers articles en laissant les pages comme **Ma page** hors du flux.

## Préparer le site

1. Renseignez [l’adresse publique du site](/fr/features/sitemap-and-server-settings/#adresse-publique). Pour un exercice local, utilisez `https://example.org` et pensez à la remplacer avant de publier.
2. Ajoutez [un résumé à Mon article](/fr/features/names-and-descriptions/#ajouter-une-description). Le plugin lit `description.webt`.
3. Décompressez le [ZIP du plugin RSS](https://hub.webette.org/assets/downloads/plugin-rss.zip) dans `_plugins`. Vous devez avoir `_plugins/rss/rss.js` et son `README.md`. [Vérifiez le plugin](/fr/features/plugins/#installer-un-plugin).

## Choisir les articles du flux

Ajoutez ces deux champs dans `webette.config.ts` après `export default {`. Si le site charge déjà des plugins, complétez les clés existantes.

```ts
plugins: ["_plugins/rss/rss.js"],
pluginConfig: { rss: { collections: ["articles"], limit: 12 } },
```

`articles` est le slug de la collection, celui qui figure dans `/articles/`. Sans `collections`, le flux réunit toutes les collections et les entrées à la racine. Avec une sélection, `includeRoot: true` ajoute les pages à la racine. `limit` va de 1 à 500 et vaut 20 par défaut.

Dans `_templates/wrapper/wrapper.hbs`, placez cette ligne juste avant `</head>` pour que les lecteurs RSS repèrent le flux à partir de la page.

```html
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS">
```

## Vérifier le flux

Cliquez sur **Générer** et ouvrez `_public/feed.xml` dans un éditeur de texte. Cherchez **Mon article**, son résumé et `https://example.org/articles/mon-article/` si vous avez gardé l’adresse d’exercice. L’adresse sert aussi d’identifiant permanent. Un changement d’adresse peut faire apparaître un article comme nouveau.

Les brouillons et les entrées hors menu sont exclus. Le plugin produit un fichier en local. Après [publication du site](/fr/cookbook/publish-a-folder/#preparer-une-copie), ouvrez `/feed.xml` sur votre domaine et ajoutez cette adresse à un lecteur RSS.
