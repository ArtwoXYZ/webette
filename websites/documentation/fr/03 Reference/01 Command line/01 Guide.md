# Ligne de commande (CLI)

L’application webette et la [CLI](/fr/reference/glossary/#cli) utilisent le même [moteur](/fr/reference/glossary/#moteur). **Test** correspond à `serve`, **Générer** à `build`. Les exemples ci-dessous utilisent la CLI du dépôt, que vous pouvez lancer sans installer l’application.

## Choisir le dossier

[Installez Git et Bun et récupérez le dépôt](/fr/developers/first-site/#installer-le-moteur). Placez le terminal dans `webette`.

Dans les exemples, les dossiers `webette` et `mon-site` se trouvent [côte à côte](/fr/developers/first-site/#installer-le-moteur). Vous lancez la commande depuis `webette`. Le chemin `../mon-site` indique à webette de remonter d’un dossier, puis d’ouvrir `mon-site`.

Remplacez `../mon-site` par le chemin de votre dossier pour travailler sur un autre site. Si le chemin comporte des espaces, entourez-le de guillemets. Sans chemin, `serve` et `build` utilisent le dossier courant.

## Lancer un aperçu

```sh
bun run packages/engine/src/cli.ts serve ../mon-site --port 0
```

Ouvrez l’adresse affichée dans le terminal. Dans `mon-site/index/01 Accueil.md`, modifiez la phrase de bienvenue et enregistrez le fichier. La page d’accueil s’actualise dans votre navigateur. Pour arrêter le serveur, appuyez sur **Ctrl+C** dans le terminal.

| Option de `serve` | Effet |
| --- | --- |
| `--port 0` | Cherche un port libre. Un numéro de 1 à 65 535 demande ce port précis. |
| `--include-drafts` | Inclut les brouillons, comme dans l’aperçu par défaut. |
| `--no-include-drafts` | Masque les brouillons. Ne combinez pas les deux options. |
| `--share` | Ouvre l’aperçu aux autres appareils du réseau. Par défaut, seul cet ordinateur y accède. |

Sur un réseau de confiance, combinez `--share` et `--no-include-drafts` pour montrer un travail en cours. Les [entrées marquées `unlisted.webt`](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) restent accessibles par leur adresse.

`serve` utilise un dossier temporaire dans `.webette`. Vos essais laissent la dernière génération dans `_public` intacte. Si vous avez [activé le partage](/fr/reference/site-settings/#recherche-et-filtres), l’aperçu permet aussi de consulter `/webette.json`.

## Générer le site

```sh
bun run packages/engine/src/cli.ts build ../mon-site
```

webette crée les fichiers prêts à mettre en ligne dans `../mon-site/_public`. La page de **Mon entrée** se trouve dans `ma-collection/mon-entree/index.html`. Pour publier, [envoyez le contenu de `_public`](/fr/cookbook/publish-a-folder/#envoyer-les-fichiers-a-un-hebergeur) à votre hébergeur.

`build` exclut les brouillons. Les options `--include-drafts` et `--no-include-drafts` sont réservées à `serve`.

Le [modèle local](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index) est enregistré dans `.webette/build/model`. Une fois les fichiers en place, webette appelle [onBuilt](/fr/reference/write-a-plugin/#onbuilt) si un plugin le définit.

## Exporter les données

```sh
bun run packages/engine/src/cli.ts build ../mon-site --export-model-only
```

Pour examiner les données du site sans créer les pages, choisissez une des deux options ci-dessous. Toutes deux écrivent dans `.webette/export`. Les pages et [les dates de la dernière génération](/fr/reference/model-and-history/#suivre-une-modification) restent intactes.

| Option | Ce que le plugin reçoit | Contenu du modèle |
| --- | --- | --- |
| `--export-model-only` | `ctx.modelOnly` vaut `true` | Structure et contenu des blocs avec les réglages habituels. |
| `--skip-content` | `ctx.modelOnly` vaut `true` et `ctx.readContent` vaut `false` | Structure seule. |

webette appelle encore `onInit`, `onScan`, `onResolved`, `transformBlock` et `transformEntry` pour les éléments concernés. Le [plugin](/fr/reference/write-a-plugin/#ordre-des-hooks) doit vérifier `ctx.readContent` avant de lire le texte d’un bloc.

La génération s’arrête après l’export JSON. Ni `extendTemplates`, ni `onGeneratePages`, ni `onBuilt` ne s’exécutent.

Pour actualiser les pages du site, relancez `build` sans ces options.

## Générer le site depuis un script

Pour lancer la même génération dans un script Bun, créez `generer.ts` à côté des dossiers `webette` et `mon-site`.

```ts
import { join } from "node:path"
import { build, createProjectLogger } from "./webette/packages/engine/src/index.ts"

const site = join(import.meta.dir, "mon-site")
const logger = await createProjectLogger(site, "build", false)
const result = await build(site, { verbose: false }, logger)
console.log(result.pages, result.draftsSkipped)
console.log(result.outputDir, result.exportDir)
```

Dans le terminal ouvert dans `webette`, lancez `bun ../generer.ts`. Le script affiche le nombre de pages, le nombre de brouillons écartés, puis les chemins du site généré (`outputDir`) et du modèle local (`exportDir`). Lors d’un export du modèle seul, `outputDir` vaut `null`.

## Aide et diagnostic

```sh
bun run packages/engine/src/cli.ts help
bun run packages/engine/src/cli.ts --version
```

`-h` et `--help` affichent aussi l’aide. Ajoutez `-v` ou `--verbose` à la commande qui échoue pour obtenir [le détail du journal](/fr/reference/logging/#terminal).

## API locale

`api --port 0` démarre le service de contrôle local. Il peut générer un site et modifier des fichiers. Les commandes précédentes fonctionnent seules. Pour écrire un client, consultez [le protocole de l’API locale](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md).
