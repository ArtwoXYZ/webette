# Journal et logs

Le journal garde la trace des [aperçus](/fr/reference/glossary/#apercu) et des générations. Vous pouvez y retrouver le fichier qui empêche la création d’une page ou vérifier si webette a chargé un plugin.

## Lire la dernière opération

Dans l’application webette, ouvrez **Réglages → Journal** et repérez le dernier test ou la dernière génération. Commencez par la première erreur de cette opération. Elle donne souvent le chemin du fichier et, pour un template, le numéro de ligne.

Corrigez la source puis enregistrez. Si l’aperçu est arrêté, relancez **Test**.

Si le [build](/fr/reference/glossary/#build) a réussi, lisez aussi les avertissements. Par exemple, si webette [ignore un plugin qui calcule le temps de lecture](/fr/features/troubleshooting/#le-plugin-ne-fait-rien), l’entrée apparaît sans la durée sous son titre.

## Terminal

Ajoutez `-v` ou `--verbose` à une [commande de la CLI](/fr/reference/command-line/#choisir-le-dossier) pour afficher les détails, l’heure et le composant concerné.

```sh
bun run packages/engine/src/cli.ts build ../mon-site -v
```

Pour une commande en français dans un terminal POSIX, placez `WEBETTE_LANG=fr` devant `bun`. La variable a priorité sur `logging.locale`, puis vient la langue du système. La langue des pages se règle [dans le site](/fr/reference/site-settings/#titre-et-adresse).

## Fichier du journal

Chaque ligne de `.webette/logs.jsonl` est un objet JSON. `level` donne le niveau, `scope` le composant, `messageKey` le message et `params` les valeurs utiles.

L’application peut traduire le même événement. Choisissez le dossier et le niveau minimum dans [logging](/fr/reference/tool-configuration/#logging).

## Depuis un plugin

Utilisez `ctx.logger.debug`, `info`, `warn` ou `error` avec une clé de message et, si nécessaire, un objet de paramètres. Un logger obtenu avec `ctx.logger.child("credits")` garde le même fichier et les mêmes réglages.

L’[API locale](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md) fournit aussi un flux de logs.

## Signaler un problème

Pour [signaler un problème sur Tangled](https://tangled.org/artwo.xyz/webette/issues), précisez votre version de webette, les actions à reproduire, le résultat attendu, le résultat obtenu et la première erreur. Si possible, joignez un petit exemple avec les seuls fichiers nécessaires pour reproduire le problème.

Retirez les chemins personnels, identifiants, jetons et textes privés de toute copie du journal.
