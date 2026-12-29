# Ligne de commande

Ouvrez un terminal à la racine du dépôt webette. Si vous avez déjà installé le projet et ses dépendances, passez à **Lancer un aperçu**. Sinon, installez [Bun](https://bun.sh/) et Git, puis exécutez ces trois commandes.

```sh
git clone --branch dev https://tangled.org/artwo.xyz/webette
cd webette
bun install --frozen-lockfile
```

## Lancer un aperçu

```sh
bun run packages/engine/src/cli.ts serve starters/blog --port 0
```

Ouvrez l’adresse indiquée dans le terminal. Changez une phrase dans un billet puis enregistrez le fichier. La page s’actualise dans le navigateur. Pour arrêter le serveur, revenez au terminal et appuyez sur **Ctrl+C**. Vous pouvez aussi essayer `bun run serve:tutorial` à la racine du dépôt.

- `--port 0` laisse votre ordinateur choisir un port libre. Pour en demander un en particulier, indiquez un numéro de 1 à 65 535.
- `--include-drafts` inclut les brouillons dans l’aperçu. `--no-include-drafts` les masque. Choisissez une seule de ces options.
- `--share` permet aux autres appareils de votre réseau d’ouvrir l’aperçu. Réservez cette option à un réseau de confiance et ajoutez `--no-include-drafts` pour éviter de partager les brouillons. Les pages hors menu restent accessibles par leur adresse.

## Générer les fichiers

```sh
bun run packages/engine/src/cli.ts build starters/blog
```

Remplacez `starters/blog` par le chemin du dossier de votre site. Entourez-le de guillemets s’il contient des espaces. Sans chemin, la commande utilise le dossier courant. Une génération complète exclut les brouillons et écrit par défaut dans `_public`. Lisez [Mettre le site en ligne](/fr/cookbook/publish-a-folder/) avant de transférer les fichiers.

Deux options de `build` servent à examiner le site. Elles laissent les pages existantes en place. Faites toujours une génération complète avant la publication.

- `--export-model-only` actualise les données dans `_public/_model` sans réécrire les pages.
- `--skip-content` exporte uniquement la structure. Vous pouvez ainsi vérifier comment webette a interprété vos dossiers.

## Comprendre une erreur

Ajoutez `-v` ou `--verbose` pour obtenir le détail des opérations. La commande `help` indique les options disponibles et `--version` la version installée.

La commande `api` démarre un service local capable de modifier des fichiers et de lancer des générations. Vous pouvez tester et publier votre site sans démarrer ce service. Avant d’écrire un client, consultez le [guide de l’API locale](https://tangled.org/artwo.xyz/webette/blob/dev/docs/local-api.md).
