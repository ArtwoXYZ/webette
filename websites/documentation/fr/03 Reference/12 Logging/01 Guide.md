# Journal

Ouvrez **Réglages → Journal** dans la console. Cherchez la première erreur de la dernière opération. Corrigez le fichier indiqué et relancez **Test** ou **Générer**.

Le terminal affiche aussi des messages. Ajoutez `--verbose` ou `-v` pour voir le détail. Pour choisir le français le temps d’une commande dans un terminal compatible POSIX, essayez ceci à la racine du dépôt.

```sh
WEBETTE_LANG=fr bun run packages/engine/src/cli.ts build starters/blog -v
```

## Fichiers et langue

Chaque site possède son propre journal, par défaut dans `.webette/logs.jsonl`. La [configuration de webette](/fr/reference/tool-configuration/) fixe le dossier et le niveau minimum. Chaque ligne conserve la clé du message et ses valeurs. La console peut afficher ce même message en français ou en anglais.

Dans le terminal, `WEBETTE_LANG` a priorité sur `logging.locale`, qui a priorité sur la langue du système. La langue des pages se règle séparément.

## Signaler un problème

Indiquez la version, ce que vous avez essayé, la première erreur utile et le minimum de fichiers à réunir pour reproduire le problème. Avant de partager un extrait du journal, faites-en une copie et retirez les noms privés, les chemins personnels, les jetons d’accès et tout contenu confidentiel. Gardez l’original avec le site.

## Depuis une extension

Le journal accepte `debug`, `info`, `warn` et `error` avec une clé de message et des valeurs facultatives. Un journal enfant conserve la même configuration et le même fichier. L’[API locale](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md) propose également un flux de messages pour les applications clientes.
