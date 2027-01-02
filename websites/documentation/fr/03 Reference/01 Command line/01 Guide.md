# Ligne de commande (CLI)

`webette <commande> [dossier] [options]`

| Commande | Résultat | Application |
| --- | --- | --- |
| [`serve`](#lancer-un-apercu) | Aperçu temporaire avec les brouillons | **Test** |
| [`build`](#generer-le-site) | Site sans les brouillons dans `_public` | **Générer** |
| [`build --export-model-only`](#exporter-les-donnees) | Modèle JSON dans `.webette/export` | — |

## Choisir le dossier

Les commandes ci-dessous se lancent à la racine du [dépôt de webette](/fr/developers/first-site/#installer-le-moteur), après `bun install --frozen-lockfile`. Remplacez `/chemin/vers/site` par le chemin absolu ou relatif du dossier contenant `webette.config.ts`. Sans chemin, webette utilise le dossier courant.

## Lancer un aperçu

```sh
bun run packages/engine/src/cli.ts serve "/chemin/vers/site" --port 0
```

L’adresse s’affiche dans le terminal. L’aperçu se met à jour à chaque enregistrement. **Ctrl+C** arrête le serveur. Le dossier temporaire se trouve dans `.webette`. `_public` reste intact.

| Option de `serve` | Effet |
| --- | --- |
| `--port 0` | Port libre. Pour imposer un port, indiquez un numéro de 1 à 65 535. |
| `--include-drafts` | Affiche les brouillons (par défaut). |
| `--no-include-drafts` | Masque les brouillons. |
| `--share` | Ouvre l’aperçu aux appareils du réseau local. |

Réservez `--share` aux réseaux de confiance. Même avec `--no-include-drafts`, les pages [non listées](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) restent accessibles par leur adresse.

## Générer le site

```sh
bun run packages/engine/src/cli.ts build "/chemin/vers/site"
```

`build` remplace le contenu de `_public`, enregistre le [modèle local](/fr/reference/model-and-history/) dans `.webette/build/model` puis appelle [`onBuilt`](/fr/reference/write-a-plugin/#onbuilt).

## Exporter les données

```sh
bun run packages/engine/src/cli.ts build "/chemin/vers/site" --export-model-only
```

| Option de `build` | `.webette/export` | `ctx.modelOnly` | `ctx.readContent` |
| --- | --- | --- | --- |
| `--export-model-only` | Structure et contenu des blocs | `true` | `true` par défaut |
| `--skip-content` | Structure seule | `true` | `false` |

Les deux options préservent `_public` et les dates de la dernière génération. Les [hooks](/fr/reference/write-a-plugin/#ordre-des-hooks) s’arrêtent avant `extendTemplates`, `onGeneratePages` et `onBuilt`.

## Générer le site depuis un script

```ts
import { build, createProjectLogger } from "/chemin/vers/webette/packages/engine/src/index.ts"

const site = "/chemin/vers/site"
const logger = await createProjectLogger(site, "build", false)
const result = await build(site, { verbose: false }, logger)
console.log(result.pages, result.draftsSkipped)
console.log(result.outputDir, result.exportDir)
```

`result.pages` · nombre de pages\
`result.draftsSkipped` · nombre de brouillons écartés\
`result.outputDir` · dossier du site généré ou `null` pour un export seul\
`result.exportDir` · dossier du modèle JSON

## Aide et diagnostic

```sh
bun run packages/engine/src/cli.ts help
bun run packages/engine/src/cli.ts --version
```

`-h`, `--help` · aide\
`-v`, `--verbose` · [journal détaillé](/fr/reference/logging/#terminal)

## API locale

`api --port 0` lance le service local sur un port libre. Il permet de modifier les fichiers du site et de le générer. [Protocole de l’API](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md)
