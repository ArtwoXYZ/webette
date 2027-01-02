# Configuration de l’outil

Le fichier `webette.tool.ts` regroupe les réglages communs aux sites que vous générez avec la même installation de webette. Pour choisir les templates, les plugins ou le tri d’un seul site, ouvrez [webette.config.ts](/fr/reference/site-configuration/#fichier-minimal).

Pour changer le port d’aperçu d’un seul site, utilisez les [réglages du site](/fr/reference/site-settings/#apercu). Pour le temps d’un seul lancement, l’option [`--port` de la CLI](/fr/reference/command-line/#lancer-un-apercu) suffit. Modifiez `webette.tool.ts` si vous voulez choisir le port par défaut pour tous vos sites.

## Quel fichier est lu ?

Si `WEBETTE_TOOL_CONFIG` est défini, il désigne le fichier à charger. Utilisez un chemin absolu ou relatif au dossier du terminal. Sinon, le moteur cherche `webette.tool.ts` dans cet ordre.

1. Le dossier de l’outil si le programme appelant l’a fourni.
2. Le dossier depuis lequel vous avez lancé webette.
3. Le paquet du moteur.

Si le moteur ne trouve aucun fichier, il utilise ses valeurs par défaut. Dans la console webette, ouvrir un site change le dossier du site à générer. Le dossier depuis lequel l’application a été lancée reste le même. Pour imposer un fichier précis, définissez `WEBETTE_TOOL_CONFIG` avec son chemin absolu avant de lancer webette.

Le premier fichier trouvé doit exporter un objet par défaut. Les clés absentes gardent les valeurs du moteur. Cet exemple demande un port libre pour l’aperçu et un journal en français.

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

## Logging

`logging.dirName` indique où enregistrer le [journal](/fr/reference/logging/#fichier-du-journal) dans chaque site. `level` fixe le niveau minimum des messages. Du plus détaillé au plus restreint, vous pouvez choisir `debug`, `info`, `warn` ou `error`. La valeur par défaut est `info`.

`locale` accepte `en` ou `fr`. À défaut, webette suit la langue du système. `WEBETTE_LANG` reste prioritaire.

## Serve

| Clé dans `serve` | Valeur interne et effet |
| --- | --- |
| `port` | `4174`. `0` choisit un port libre. |
| `liveReloadIntervalMs` | `1000`. Attente maximale avant la prochaine vérification. La page s’actualise dès que webette a fini de la générer. |
| `watcherDebounceMs` | `150`. Délai en millisecondes pour regrouper les enregistrements rapprochés. |

`build.includeDrafts` vaut `true` par défaut et n’agit que sur l’aperçu. **Générer** exclut toujours les brouillons. Les [options de serve](/fr/reference/command-line/#lancer-un-apercu) peuvent modifier ce choix pour une session.

## Remplacer les fichiers du site

`build.outputDirName` vaut `"_public"`. Ce dossier contient les fichiers à mettre en ligne. Choisissez un dossier différent de celui du journal (`logging.dirName`) et gardez vos originaux en dehors de ces deux dossiers.

| `build.overwrite` | Si le dossier de sortie existe |
| --- | --- |
| `"none"` | Refuse de le remplacer. |
| `"replace-all"` | Par défaut, prépare les nouveaux fichiers dans un dossier voisin et remplace l’ancien dossier si la génération réussit. |
| `"replace-files"` | Met à jour les fichiers après le rendu et retire les anciens résultats. |

**Test** crée son propre dossier temporaire dans `.webette`, même si `overwrite` vaut `"none"`. **Publier** reprend les fichiers de la dernière génération dans le dossier indiqué par `build.outputDirName`.

Le dossier choisi avec `logging.dirName` contient aussi le modèle local (`build/model`), la liste des fichiers de la dernière génération (`build/files.json`) et les exports du modèle seul (`export`). Si vous changez ce réglage, [transférez aussi votre historique](/fr/reference/model-and-history/#changer-d-ordinateur).

## Autres options de génération

- `generateIndex`, `prettyPrint` et `protectAssets` sont activés par défaut. Ils créent les index, indentent le HTML et masquent les listes de fichiers des dossiers de médias. Un média reste accessible par son URL.
- `writeHtaccess` et `writeNginxSample` sont désactivés par défaut. Ils créent des [fichiers pour le serveur](/fr/features/sitemap-and-server-settings/#fichiers-pour-le-serveur).
- Par défaut, `exportModel.only` vaut `false` et `readContent` vaut `true`. `exportModel.only: true` limite la génération au modèle. `readContent: false` impose aussi cet export seul, sans le contenu des blocs. Dans les deux cas, les fichiers HTML existants restent en place. [Comparer les deux options de la CLI](/fr/reference/command-line/#exporter-les-donnees).

## Pourquoi le port est-il 4173 ?

Quand vous lancez la ligne de commande depuis le dépôt, [le fichier fourni avec le moteur](https://tangled.org/artwo.xyz/webette/blob/main/packages/engine/webette.tool.ts) choisit `4173`, `300` ms pour le regroupement des modifications et `replace-files`. Les options pour Apache et Nginx y sont désactivées.

Les [réglages de l’application webette](/fr/reference/site-settings/#ou-sont-enregistres-mes-choix) peuvent remplacer les valeurs correspondantes pour un seul site. Les options de la [CLI](/fr/reference/glossary/#cli) ont le dernier mot pour une commande.
