# webette.tool.ts

`webette.tool.ts` définit les réglages communs aux sites générés avec cette installation. Pour un seul site, utilisez les [réglages de la console](/fr/reference/site-settings/) ou [`webette.config.ts`](/fr/reference/site-configuration/).

## Quel fichier est lu ?

`WEBETTE_TOOL_CONFIG` désigne un fichier précis par chemin absolu ou relatif au dossier de lancement. Sinon, le moteur cherche `webette.tool.ts` dans cet ordre.

1. Dossier de l’outil, si le programme appelant le fournit
2. Dossier de lancement de webette
3. Paquet du moteur

Le premier fichier trouvé doit exporter un objet par défaut. Les clés absentes gardent les valeurs internes. Ouvrir un autre site dans la console ne change pas le dossier de lancement.

## Logging

| `logging` | Valeurs | Défaut interne |
| --- | --- | --- |
| `level` | `debug`, `info`, `warn`, `error` | `info` |
| `locale` | `en`, `fr` · `WEBETTE_LANG` a priorité | Langue du système |
| `dirName` | Dossier du [journal](/fr/reference/logging/) et du modèle local dans le site | `.webette` |

## Serve

| Clé dans `serve` | Valeur interne et effet |
| --- | --- |
| `port` | `4174`. `0` choisit un port libre. |
| `liveReloadIntervalMs` | `1000`. Attente maximale avant la prochaine vérification. La page s’actualise dès que webette a fini de la générer. |
| `watcherDebounceMs` | `150`. Délai en millisecondes pour regrouper les enregistrements rapprochés. |

### Pourquoi le port est-il 4173 ?

Le fichier fourni dans le dépôt remplace les valeurs internes par `port: 4173`, `watcherDebounceMs: 300` et `overwrite: "replace-files"`. Les réglages du site et `--port` ont priorité.

## Remplacer les fichiers du site

`build.outputDirName` vaut `"_public"` par défaut. Choisissez un dossier distinct de `logging.dirName`, sans fichiers sources.

| `build.overwrite` | Si le dossier de sortie existe |
| --- | --- |
| `"none"` | Refuse de le remplacer. |
| `"replace-all"` | Par défaut, prépare les nouveaux fichiers dans un dossier voisin et remplace l’ancien dossier si la génération réussit. |
| `"replace-files"` | Met à jour les fichiers après le rendu et retire les anciens résultats. |

**Test** utilise un dossier temporaire, même avec `"none"`. **Publier** reprend les fichiers de la dernière génération.

## Autres options de génération

| `build` | Défaut | Effet |
| --- | --- | --- |
| `includeDrafts` | `true` | Brouillons dans l’aperçu uniquement |
| `generateIndex` | `true` | Index automatiques |
| `prettyPrint` | `true` | Indentation du HTML |
| `protectAssets` | `true` | Page d’index dans les dossiers des médias. Les fichiers restent accessibles |
| `writeHtaccess`, `writeNginxSample` | `false` | [Fichiers pour Apache et Nginx](/fr/features/sitemap-and-server-settings/#fichiers-pour-le-serveur) |
| `exportModel.only` | `false` | Exporter le modèle seul |
| `readContent` | `true` | À `false`, exporter la structure seule, sans lire le contenu des blocs |

L’[export seul](/fr/reference/command-line/#exporter-les-donnees) laisse les pages existantes intactes. Avant de changer `logging.dirName`, conservez l’[historique](/fr/reference/model-and-history/) et le relevé des fichiers de la dernière génération.

## Exemple de configuration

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
