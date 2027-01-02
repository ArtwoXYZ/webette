# Ajouter un plugin

Un [plugin](/fr/reference/glossary/#plugin) ajoute une fonction à webette. Ici, vous allez choisir la date de publication d’une entrée. À chaque [génération du site](/fr/reference/glossary/#build), le plugin `entry-dates` lit la date que vous avez écrite dans le dossier de l’entrée.

Pour une interaction après l’ouverture de la page, comme un bouton qui agrandit le texte, utilisez plutôt [un script du thème](/fr/features/templates-and-layouts/#reagir-a-un-clic-dans-le-navigateur).

## Installer un plugin

Dans le dossier de votre site, ouvrez `webette.config.ts`. Le champ `plugins` indique quels plugins webette doit charger. Si `entry-dates` est déjà installé, vous pouvez passer à [la vérification](#verifier-et-retirer-le-plugin).

> [!WARNING]
> Le code d’un plugin s’exécute sur votre ordinateur avec accès à vos fichiers. Arrêtez l’aperçu avant l’installation. Vérifiez la provenance du plugin, son code et son README avant de le placer dans le site.

1. Téléchargez [le plugin de dates](https://hub.webette.org/assets/downloads/plugin-entry-dates.zip) et décompressez le ZIP en dehors du site. Lisez `README.md` et `entry-dates.js`.
2. Dans le dossier du site, créez un dossier `_plugins` à côté de `webette.config.ts` s’il n’existe pas encore.
3. Si vous faites confiance au plugin, glissez le dossier `entry-dates` dans `_plugins`. Vérifiez que vous retrouvez les fichiers à ces emplacements.

```text
mon-site/
├── webette.config.ts
└── _plugins/
    └── entry-dates/
        ├── README.md
        ├── entry-dates.js
        ├── LICENSE.txt
        └── NOTICE.txt
```

Si `webette.config.ts` ne contient pas encore de champ `plugins`, ajoutez cette ligne juste après `export default {`.

```ts
"plugins": ["_plugins/entry-dates/entry-dates.js"],
```

Si `plugins` contient déjà une liste de fichiers, ajoutez le chemin du plugin à cette liste. Avec `plugins: { dir: "_plugins" }`, webette charge déjà tous les plugins du dossier. [Comment webette charge les plugins](/fr/reference/write-a-plugin/#charger-un-plugin).

## Vérifier et retirer le plugin

Dans le dossier `Ma collection/01 Mon entrée`, créez un fichier `created.webt`. Pour [fixer la date](/fr/features/tags-and-dates/#fixer-une-date) au 8 mars 2025, écrivez `2025-03-08` dans ce fichier. Enregistrez-le et cliquez sur **Générer**.

Le thème de **Mon site** n’affiche pas les dates. Pour vérifier le résultat, ouvrez le fichier de l’entrée dans le [modèle de données](/fr/reference/model-and-history/), `.webette/build/model/entries/ma-collection/mon-entree.json`. La valeur de `createdAt` doit commencer par `2025-03-08`.

En cas d’erreur, [vérifiez les fichiers du plugin](/fr/features/troubleshooting/#le-plugin-ne-fait-rien).

Pour désactiver le plugin, retirez son chemin du tableau `plugins`. Si webette charge tous les plugins du dossier `_plugins`, déplacez `entry-dates` en dehors du site. Cliquez à nouveau sur **Générer**.

## Plugins du catalogue

| Besoin | Plugin et résultat |
| --- | --- |
| Reprendre la date d’un ancien billet | [Dates des pages](https://hub.webette.org/fr/plugins/entry-dates/) lit `created.webt` et `updated.webt`. |
| Accorder le fond à la photo du projet | [Couleur de l’image](https://hub.webette.org/fr/plugins/image-color/) fournit au template la couleur moyenne de la première image. |
| Permettre l’abonnement aux entrées | [RSS](https://hub.webette.org/fr/plugins/rss/) produit [`feed.xml`](/fr/cookbook/offer-an-rss-feed/#verifier-le-flux). |
| Créer une affiche de vidéo | [Vidéo](https://hub.webette.org/fr/plugins/video/) utilise FFmpeg et ffprobe pour extraire une image et, en option, créer une version MP4. |
| Préparer des publications sur AT Protocol | [Standard.site](https://hub.webette.org/fr/plugins/standard-site/) prépare `.webette/plugins/standard-site.json`. |
| Demander l’archivage des pages | [Wayback Machine](https://hub.webette.org/fr/plugins/wayback/) prépare `.webette/plugins/wayback.json` à partir du sitemap. |

Par défaut, les deux derniers plugins préparent les données en local. Vérifiez les adresses et le contenu avant d’autoriser un envoi selon leur README. Gardez les identifiants hors du dossier du site.
