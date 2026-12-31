# Ligne de commande (CLI)

L’application webette et la [CLI](/fr/reference/glossary/#cli) utilisent le même [moteur](/fr/reference/glossary/#moteur). **Test** correspond à `serve`, **Générer** à `build`. Les exemples ci-dessous utilisent la CLI du dépôt, que vous pouvez lancer sans installer l’application.

## Choisir le dossier

[Installez Git et Bun et récupérez le dépôt](/fr/developers/first-site/#installer-le-moteur). Placez le terminal dans `webette`.

Les commandes supposent que le dossier du site s’appelle `mon-site` et se trouve à côté du dépôt `webette`. C’est la disposition du [premier site du parcours Développement](/fr/developers/first-site/).

Remplacez `../mon-site` par le chemin de votre dossier pour travailler sur un autre site. Si le chemin comporte des espaces, entourez-le de guillemets. Sans chemin, `serve` et `build` utilisent le dossier courant.

## Lancer un aperçu

```sh
bun run packages/engine/src/cli.ts serve ../mon-site --port 0
```

Ouvrez l’adresse affichée. Enregistrez une modification pour actualiser la page. **Ctrl+C** arrête le serveur.

| Option de `serve` | Effet |
| --- | --- |
| `--port 0` | Cherche un port libre. Un numéro de 1 à 65 535 demande ce port précis. |
| `--include-drafts` | Inclut les brouillons, comme dans l’aperçu par défaut. |
| `--no-include-drafts` | Masque les brouillons. Ne combinez pas les deux options. |
| `--share` | Ouvre l’aperçu aux autres appareils du réseau. Par défaut, seul cet ordinateur y accède. |

Sur un réseau de confiance, combinez `--share` et `--no-include-drafts` pour montrer un travail en cours. Les [entrées marquées `unlisted.webt`](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) restent accessibles par leur adresse.

Même avec `--share`, le serveur d’aperçu refuse les requêtes vers `/_model/`, y compris depuis un autre appareil. Cette protection concerne le serveur de webette. Si vous déposez `_public` tel quel chez un hébergeur, celui-ci peut servir les fichiers JSON.

## Générer le site

```sh
bun run packages/engine/src/cli.ts build ../mon-site
```

Le build complet écrit par défaut dans `../mon-site/_public`, exclut les brouillons et appelle [onBuilt](/fr/reference/write-a-plugin/#onbuilt) si un plugin le définit. Le dossier contient les pages et le modèle local. Pour publier sans la console webette, [préparez une copie avec Bun](#preparer-une-copie-publique-avec-bun).

## Exporter les données

```sh
bun run packages/engine/src/cli.ts build ../mon-site --export-model-only
```

Les deux options suivantes remplacent [`_model`](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index) et laissent les fichiers HTML existants en place. Choisissez celle à mettre à la fin de la commande.

| Option | Ce que le plugin reçoit | Contenu du modèle |
| --- | --- | --- |
| `--export-model-only` | `ctx.modelOnly` vaut `true` | Structure et contenu des blocs avec les réglages habituels. |
| `--skip-content` | `ctx.modelOnly` vaut `true` et `ctx.readContent` vaut `false` | Structure seule. |

> [!NOTE]
> Sur une entrée qui contient du texte, `--skip-content` peut modifier `updatedAt` deux fois, à l’export puis au retour du texte lors du prochain build. Pour inspecter la structure seule en conservant [les dates du site](/fr/reference/model-and-history/#suivre-une-modification), travaillez sur une copie.

webette appelle encore `onInit`, `onScan`, `onResolved`, `transformBlock` et `transformEntry` pour les éléments concernés. Le [plugin](/fr/reference/write-a-plugin/#ordre-des-hooks) doit vérifier `ctx.readContent` avant de lire le texte d’un bloc.

La génération s’arrête après l’export JSON. Ni `extendTemplates`, ni `onGeneratePages`, ni `onBuilt` ne s’exécutent.

Relancez un build complet pour actualiser le site.

## Préparer une copie publique avec Bun

La CLI n’a pas de commande de publication. La fonction `buildPublic` du moteur prépare la même copie que [Publier → Préparer une copie](/fr/cookbook/publish-a-folder/#preparer-une-copie). Elle travaille depuis les sources, même si vous n’avez pas lancé `build`.

Avec les dossiers du cours, placez ce script dans `atelier/publier.ts`, à côté de `webette` et de `mon-site`.

```ts
import { join } from "node:path"
import { buildPublic, createProjectLogger } from "./webette/packages/engine/src/index.ts"

const site = join(import.meta.dir, "mon-site")
const destination = join(import.meta.dir, "a-publier")
const logger = await createProjectLogger(site, "publish", false)

await buildPublic(site, destination, logger)
```

Depuis le dépôt `webette`, lancez le script.

```sh
bun ../publier.ts
```

Un nouveau dossier `atelier/a-publier` contient `index.html` et les fichiers à envoyer. Si ce dossier existe déjà, même vide, la copie échoue et laisse le dossier intact. Choisissez un nouveau nom pour la prochaine copie. La destination doit être hors du site.

`buildPublic` laisse de côté les brouillons, `_model`, les templates sources, les plugins, les fichiers de configuration de webette, les fichiers cachés, les logs `.log` et les fichiers serveur `.htaccess` et `nginx.conf`. Cette opération n’appelle pas `onBuilt`. Vérifiez le contenu avant de [l’envoyer chez votre hébergeur](/fr/cookbook/publish-a-folder/#envoyer-les-fichiers-a-un-hebergeur).

## Aide et diagnostic

```sh
bun run packages/engine/src/cli.ts help
bun run packages/engine/src/cli.ts --version
```

`-h` et `--help` affichent aussi l’aide. Ajoutez `-v` ou `--verbose` à la commande qui échoue pour obtenir [le détail du journal](/fr/reference/logging/#terminal).

## API locale

`api --port 0` démarre le service de contrôle local. Il peut lancer des builds et modifier des fichiers. Les commandes précédentes fonctionnent seules. Pour écrire un client, consultez [le protocole de l’API locale](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md).
