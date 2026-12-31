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

## Générer le site

```sh
bun run packages/engine/src/cli.ts build ../mon-site
```

Le build complet écrit par défaut dans `../mon-site/_public`, exclut les brouillons et appelle [onBuilt](/fr/reference/write-a-plugin/#onbuilt) si un plugin le définit. Lisez [quels fichiers envoyer](/fr/cookbook/publish-a-folder/#preparer-une-copie) avant de copier le résultat sur un serveur.

## Exporter les données

```sh
bun run packages/engine/src/cli.ts build ../mon-site --export-model-only
```

`--export-model-only` remplace [les données de _model](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index) et laisse les pages HTML précédentes en place. Remplacez cette option par `--skip-content` pour exporter la structure sans lire le contenu des blocs.

Relancez un build complet pour actualiser le site.

## Aide et diagnostic

```sh
bun run packages/engine/src/cli.ts help
bun run packages/engine/src/cli.ts --version
```

`-h` et `--help` affichent aussi l’aide. Ajoutez `-v` ou `--verbose` à la commande qui échoue pour obtenir [le détail du journal](/fr/reference/logging/#terminal).

## API locale

`api --port 0` démarre le service de contrôle local. Il peut lancer des builds et modifier des fichiers. Les commandes précédentes fonctionnent seules. Pour écrire un client, consultez [le protocole de l’API locale](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md).
