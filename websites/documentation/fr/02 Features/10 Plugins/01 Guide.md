# Extensions

Une extension travaille au moment où webette génère le site. Elle s’exécute sur votre ordinateur et peut accéder à vos fichiers. Installez uniquement des extensions de confiance.

Les extensions d’une cartouche sont déjà à leur place. Par exemple, la cartouche [Portfolio](https://hub.webette.org/fr/starters/portfolio/) contient les quatre extensions nécessaires à Mica.

## Ajoutez une extension à un site existant

1. Téléchargez l’un des ZIP ci-dessous. Décompressez-le dans un dossier `_plugins` à côté de `webette.config.ts`.
2. Ouvrez le README du nouveau dossier. Vérifiez le code avant d’activer l’extension.
3. Dans `webette.config.ts`, ajoutez son chemin à la liste `plugins`. Gardez les autres réglages du site et de ses modèles.
4. Enregistrez, générez le site et consultez **Réglages → Journal**.

Par exemple, l’extension **Dates des pages** doit se trouver dans `_plugins/entry-dates/entry-dates.js`. Si c’est la première, ajoutez la ligne suivante dans l’objet exporté par la configuration.

```ts
plugins: ["_plugins/entry-dates/entry-dates.js"],
```

## Téléchargements

- [Dates des pages](https://hub.webette.org/assets/downloads/plugin-entry-dates.zip) lit la date de publication et la date de révision dans deux petits fichiers.
- [Couleur de l’image](https://hub.webette.org/assets/downloads/plugin-image-color.zip) fournit au modèle la couleur moyenne de la première image d’une page, comme dans Mica.
- [Flux RSS](https://hub.webette.org/assets/downloads/plugin-rss.zip) prépare un fichier `feed.xml` avec les collections de votre choix.
- [Vidéo](https://hub.webette.org/assets/downloads/plugin-video.zip) utilise FFmpeg pour créer une affiche, décrire la vidéo et, si vous le souhaitez, produire une copie MP4.
- [Standard.site](https://hub.webette.org/assets/downloads/plugin-standard-site.zip) prépare les données pour un compte AT Protocol. Relisez `.webette/plugins/standard-site.json` avant tout envoi.
- [Wayback Machine](https://hub.webette.org/assets/downloads/plugin-wayback.zip) prépare les demandes d’archivage des pages publiques du plan du site. Vérifiez `.webette/plugins/wayback.json` après la génération.

Avec les réglages par défaut, tout reste sur votre ordinateur. Pour les deux dernières extensions, le README explique comment autoriser un envoi. Vérifiez d’abord la destination et la liste des pages. Conservez vos identifiants en dehors du dossier du site.

Le guide [Écrire une extension](/fr/reference/write-a-plugin/) explique à quelles étapes vous pouvez intervenir.
