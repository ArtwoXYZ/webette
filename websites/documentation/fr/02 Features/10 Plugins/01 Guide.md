# Plugins du catalogue

Un [plugin](/fr/reference/glossary/#plugin) s’exécute pendant la génération du site, sur votre ordinateur. Les interactions dans le navigateur relèvent des [scripts du thème](/fr/themes/theme-assets/#javascript-cote-navigateur).

## Installer un plugin

> [!WARNING]
> Un plugin peut lire et modifier vos fichiers. Arrêtez **Test** et vérifiez sa provenance et son code avant de l’ajouter au site.

1. Décompressez le ZIP du plugin en dehors du site. Lisez son `README.md`.
2. Placez le dossier du plugin dans `_plugins/` à la racine du site, ou dans le dossier prévu par la configuration.
3. Vérifiez le champ `plugins` dans `webette.config.ts`.

| Valeur de `plugins` | Activation |
| --- | --- |
| Liste de chemins | Ajoutez le chemin du module à la liste |
| `{ "dir": "_plugins" }` | Chaque sous-dossier de `_plugins/` est chargé automatiquement |
| Champ absent | Ajoutez la propriété `plugins` à côté de `site` |

Pour [Dates des pages](https://hub.webette.org/assets/downloads/plugin-entry-dates.zip) (ZIP), le dossier `_plugins/entry-dates/` contient `README.md` et `entry-dates.js`.

```ts
"plugins": ["_plugins/entry-dates/entry-dates.js"],
```

[Options dans `pluginConfig`](/fr/plugins/plugin-settings/) · [Ordre de chargement](/fr/reference/write-a-plugin/#charger-un-plugin)

## Vérifier et retirer le plugin

- **Chargement** — Après **Générer**, ouvrez `.webette/build/model/site.json`. Dans la liste `plugins`, cherchez `"id": "entry-dates"`. [Identifiant absent ou plugin sans effet](/fr/features/troubleshooting/#le-plugin-ne-fait-rien)
- **Résultat** — Dans le [fichier JSON de l’entrée](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index), `createdAt` doit reprendre la [date indiquée dans `created.webt`](/fr/features/tags-and-dates/#fixer-une-date).
- **Désactivation** — Retirez le chemin de la liste ou déplacez le dossier du plugin hors du répertoire chargé automatiquement. Relancez la génération.

## Plugins du catalogue

| Besoin | Plugin et résultat |
| --- | --- |
| Reprendre la date d’un ancien billet | [Dates des pages](https://hub.webette.org/fr/plugins/entry-dates/) lit `created.webt` et `updated.webt`. |
| Accorder le fond à la photo du projet | [Couleur de l’image](https://hub.webette.org/fr/plugins/image-color/) fournit au template la couleur moyenne de la première image. |
| Permettre l’abonnement aux entrées | [RSS](https://hub.webette.org/fr/plugins/rss/) produit [`feed.xml`](/fr/cookbook/offer-an-rss-feed/#verifier-le-flux). |
| Créer une affiche de vidéo | [Vidéo](https://hub.webette.org/fr/plugins/video/) utilise FFmpeg et ffprobe pour extraire une image et, en option, créer une version MP4. |
| Préparer des publications sur AT Protocol | [Standard.site](https://hub.webette.org/fr/plugins/standard-site/) prépare `.webette/plugins/standard-site.json`. |
| Demander l’archivage des pages | [Wayback Machine](https://hub.webette.org/fr/plugins/wayback/) prépare `.webette/plugins/wayback.json` à partir du sitemap. |

Standard.site et Wayback Machine préparent les données en local par défaut. Vérifiez le contenu avant tout envoi et gardez les identifiants hors du dossier du site.
