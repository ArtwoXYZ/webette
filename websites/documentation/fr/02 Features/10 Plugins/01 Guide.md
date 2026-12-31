# Ajouter un plugin

Un [plugin](/fr/reference/glossary/#plugin) intervient pendant le [build](/fr/reference/glossary/#build). Le plugin de dates, par exemple, lit un fichier de chaque entrée avant que webette ne classe les entrées par date.

Pour une interaction après l’ouverture de la page, comme un bouton qui agrandit le texte, utilisez plutôt [un script du thème](/fr/features/templates-and-layouts/#reagir-a-un-clic-dans-le-navigateur).

## Installer un plugin

Prenons une collection `Ma collection` et une entrée `01 Mon entrée` à laquelle vous voulez donner une date de publication. Vérifiez d’abord si le site utilise déjà le plugin `entry-dates`. La liste figure dans le champ `plugins` de `webette.config.ts`.

> [!WARNING]
> Le code d’un plugin s’exécute sur votre ordinateur avec accès à vos fichiers. Arrêtez l’aperçu avant l’installation. Vérifiez la provenance du plugin, son code et son README avant de le placer dans le site.

1. Décompressez [l’archive du plugin de dates](https://hub.webette.org/assets/downloads/plugin-entry-dates.zip) en dehors de votre site. Ouvrez `README.md` et `entry-dates.js`.
2. Si vous faites confiance au plugin, placez le dossier `entry-dates` dans `_plugins`, à côté de `webette.config.ts`. Voici l’emplacement que vous indiquerez à webette.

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

Ajoutez ce champ juste après `export default {` dans `webette.config.ts`. Conservez les autres champs.

Si `plugins` est déjà un tableau, ajoutez le chemin à ce tableau. Si `plugins` vaut `{ dir: "_plugins" }`, tous les plugins du dossier sont déjà détectés. [Comprendre l’ordre de chargement](/fr/reference/write-a-plugin/#charger-un-plugin).

```ts
"plugins": ["_plugins/entry-dates/entry-dates.js"],
```

## Vérifier et retirer le plugin

[Fixez la date de l’entrée](/fr/features/tags-and-dates/#fixer-une-date). Cliquez sur **Générer**.

Dans le [modèle de données](/fr/reference/model-and-history/), vérifiez la valeur de `createdAt` dans `_public/_model/entries/ma-collection/mon-entree.json`. Un thème peut omettre la date même si le plugin l’a bien changée.

En cas d’erreur, [vérifiez les fichiers du plugin](/fr/features/troubleshooting/#le-plugin-ne-fait-rien).

Pour désactiver le plugin, retirez son chemin du tableau `plugins`. Si le site détecte tout le dossier, il n’y a pas d’interrupteur par plugin. Déplacez le dossier `entry-dates` hors du site ou remplacez la détection automatique par la liste des plugins à charger. Relancez le build.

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
