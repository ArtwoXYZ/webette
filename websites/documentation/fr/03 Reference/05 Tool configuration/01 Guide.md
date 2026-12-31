# Configuration de l’outil

`webette.tool.ts` fournit les valeurs communes aux sites que vous traitez avec la même installation. Pour choisir les templates, les plugins ou le tri d’un seul site, ouvrez [webette.config.ts](/fr/reference/site-configuration/#fichier-minimal).

Pour changer le port d’aperçu d’un seul site, utilisez les [réglages du site](/fr/reference/site-settings/#apercu). Pour le temps d’un seul lancement, l’option [`--port` de la CLI](/fr/reference/command-line/#lancer-un-apercu) suffit. Modifiez `webette.tool.ts` si vous voulez choisir le port par défaut pour tous vos sites.

## Quel fichier est lu ?

Si `WEBETTE_TOOL_CONFIG` est défini, il désigne le fichier à charger. Utilisez un chemin absolu ou relatif au dossier du terminal. Sinon, le moteur cherche `webette.tool.ts` dans cet ordre.

1. Le dossier de l’outil si le programme appelant l’a fourni.
2. Le dossier courant du processus.
3. Le paquet du moteur.

Si aucun fichier n’est trouvé, le moteur utilise ses valeurs par défaut. Choisir un site dans la console webette ne fait pas de ce dossier le dossier courant de l’application. La console n’indique pas le chemin de `webette.tool.ts`. Pour imposer un fichier précis, définissez `WEBETTE_TOOL_CONFIG` avec son chemin absolu avant de lancer webette.

Le premier fichier trouvé doit exporter un objet par défaut. Les clés absentes reprennent les valeurs internes du moteur. Exemple avec un port libre et un journal en français.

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

`logging.dirName` nomme le dossier des [logs](/fr/reference/logging/#fichier-du-journal) dans chaque site. `level` est le niveau minimum, par ordre croissant `debug`, `info`, `warn`, `error`. La valeur interne est `info`.

`locale` accepte `en` ou `fr`. À défaut, webette suit la langue du système. `WEBETTE_LANG` reste prioritaire.

## Serve

| Clé dans `serve` | Valeur interne et effet |
| --- | --- |
| `port` | `4174`. `0` choisit un port libre. |
| `liveReloadIntervalMs` | `1000`. Attente maximale avant la prochaine vérification. La page s’actualise dès qu’un build réussit. |
| `watcherDebounceMs` | `150`. Délai en millisecondes pour regrouper les enregistrements rapprochés. |

`build.includeDrafts` vaut `true` par défaut et n’agit que sur l’aperçu. Les [options de serve](/fr/reference/command-line/#lancer-un-apercu) peuvent modifier ce choix pour une session.

## Build et fichiers existants

`build.outputDirName` vaut `"_public"`. Donnez au résultat et au journal deux dossiers distincts réservés à webette. Gardez vos originaux ailleurs.

| `build.overwrite` | Si le dossier de sortie existe |
| --- | --- |
| `"none"` | Refuse de le remplacer. |
| `"replace-all"` | Valeur interne. Prépare le résultat à côté, puis échange les dossiers au succès. |
| `"replace-files"` | Met à jour les fichiers après le rendu et retire les anciens résultats. C’est aussi le mode de l’aperçu. |

Les [plugins qui produisent des fichiers](/fr/reference/write-a-plugin/#ongeneratepages) doivent les déclarer pour qu’ils soient conservés.

Ces choix concernent la sortie locale du build. Dans l’application, [Préparer une copie](/fr/cookbook/publish-a-folder/#preparer-une-copie) crée un nouveau sous-dossier. La [fonction `buildPublic`](/fr/reference/command-line/#preparer-une-copie-publique-avec-bun) exige une destination qui n’existe pas encore.

## Autres options de build

- `generateIndex`, `prettyPrint` et `protectAssets` sont activés par défaut. Ils créent les index, indentent le HTML et masquent les listes de fichiers des dossiers de médias. Un média reste accessible par son URL.
- `writeHtaccess` et `writeNginxSample` sont désactivés dans les valeurs internes. Ils créent des [fichiers pour le serveur](/fr/features/sitemap-and-server-settings/#fichiers-pour-le-serveur).
- `includeDrafts` règle l’aperçu. Même avec `true`, un build sans aperçu exclut les brouillons.
- Par défaut, `exportModel.only` vaut `false` et `readContent` vaut `true`. `exportModel.only: true` limite la génération au modèle. `readContent: false` impose aussi cet export seul, sans le contenu des blocs. Dans les deux cas, les fichiers HTML existants restent en place. [Comparer les deux options de la CLI](/fr/reference/command-line/#exporter-les-donnees).

## Pourquoi le port est-il 4173 ?

Dans un clone, [le fichier du dépôt](https://tangled.org/artwo.xyz/webette/blob/main/packages/engine/webette.tool.ts) choisit `4173`, `300` ms pour le regroupement des modifications et `replace-files`. Il active aussi les deux fichiers serveur.

Les [réglages de l’application webette](/fr/reference/site-settings/#ou-sont-enregistres-mes-choix) peuvent remplacer les valeurs correspondantes pour un seul site. Les options de la [CLI](/fr/reference/glossary/#cli) ont le dernier mot pour une commande.
