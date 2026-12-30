# Configuration de webette

Le fichier `webette.tool.ts` réunit les options communes à plusieurs sites. La [configuration du site](/fr/reference/site-configuration/) précise ses modèles, son contenu et ses médias.

Pour choisir un fichier, indiquez son chemin absolu dans `WEBETTE_TOOL_CONFIG` ou donnez un chemin relatif au dossier courant. Sinon, webette cherche d’abord dans le dossier de l’outil si vous en avez fourni un, puis dans le dossier courant, puis dans le paquet du moteur. Il charge le premier fichier trouvé. Le fichier doit exporter sa configuration par défaut.

```ts
export default {
  logging: { level: "info", locale: "fr", dirName: ".webette" },
  serve: { port: 0, liveReloadIntervalMs: 1000, watcherDebounceMs: 300 },
  build: {
    outputDirName: "_public",
    overwrite: "replace-files",
    includeDrafts: true,
    generateIndex: true,
    protectAssets: true,
  },
};
```

## Journal

Du plus détaillé au plus sélectif, les niveaux sont `debug`, `info`, `warn` et `error`. La clé `locale` permet d’imposer `fr` ou `en`. Le [journal](/fr/reference/logging/) se trouve dans le dossier du site.

## Aperçu

Le champ `port` fixe le port d’écoute. Dès que la nouvelle page est prête, le navigateur l’affiche. Quand rien ne change, `liveReloadIntervalMs` fixe le délai entre deux vérifications. Avec `watcherDebounceMs`, vous réglez le temps d’attente après une modification avant de relancer la génération. Ces deux durées sont en millisecondes. La valeur de `build.includeDrafts` règle la présence des brouillons dans l’aperçu. Une génération complète les exclut toujours.

## Sortie

Réservez deux dossiers distincts à webette dans le site, un pour `outputDirName` et un pour `logging.dirName`. Gardez vos originaux et vos modèles en dehors des deux.

- `overwrite: "none"` arrête la génération si le dossier de sortie existe déjà.
- `overwrite: "replace-all"` prépare les fichiers à côté de la version actuelle et remplace le dossier une fois la génération réussie.
- `overwrite: "replace-files"` prépare les fichiers, les met à jour sur place et retire les pages et ressources devenues inutiles. C’est le mode de l’aperçu.

Les extensions peuvent ajouter des fichiers à la liste. Ne gardez jamais votre unique copie d’un document dans le dossier de sortie. webette peut le retirer à la prochaine génération.

## Autres options de génération

- `generateIndex` crée l’accueil et les index des collections.
- `prettyPrint` indente le HTML.
- `protectAssets` place une page d’index dans les dossiers de médias pour en masquer la liste. Chaque fichier reste accessible par son adresse.
- `writeHtaccess` et `writeNginxSample` préparent les [fichiers du serveur](/fr/features/sitemap-and-server-settings/).
- `exportModel.only` limite la sortie au modèle de données et `readContent: false` limite la lecture à la structure. Utilisez ces options avec `build`. L’aperçu a besoin des pages.

## Quelles valeurs s’appliquent ?

Sans configuration, le moteur choisit le port `4174` et `replace-all`. Le [fichier du dépôt](https://tangled.org/artwo.xyz/webette/blob/main/packages/engine/webette.tool.ts) choisit le port `4173`, `replace-files` et la création des deux fichiers de serveur. Dans les deux cas, la langue du journal suit celle du terminal sauf indication contraire. Les réglages de la console peuvent remplacer des valeurs pour un site. Les options de la commande ont priorité pendant son exécution.
