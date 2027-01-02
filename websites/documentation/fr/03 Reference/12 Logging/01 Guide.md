# Journal et logs

## Lire la dernière opération

**Réglages → Journal** · La première erreur du dernier test ou de la dernière génération indique souvent le fichier à corriger. Une génération réussie peut contenir des avertissements, par exemple si webette a ignoré un plugin.

## Terminal

`-v`, `--verbose` · heure, composant et détails de chaque message dans la [CLI](/fr/reference/command-line/).

```sh
bun run packages/engine/src/cli.ts build "/chemin/vers/site" -v
```

Langue du journal, par ordre de priorité · `WEBETTE_LANG` → [`logging.locale`](/fr/reference/tool-configuration/#logging) → langue du système.

## Fichier du journal

`.webette/logs.jsonl` · un objet JSON par ligne.

```json
{
  "timestamp": "2026-12-31T18:29:34.377Z",
  "level": "warn",
  "scope": "webette.cli.build.build",
  "messageKey": "build.pluginMissingReadme",
  "params": {
    "folder": "credits"
  }
}
```

| Champ | Valeur |
| --- | --- |
| `timestamp` | Date et heure UTC |
| `level` | `debug`, `info`, `warn`, `error` |
| `scope` | Composant qui a écrit le message |
| `messageKey` | Identifiant du message, commun à toutes les langues |
| `params` | Paramètres du message. Ici, le fichier manquant est `_plugins/credits/README.md`. |

[Dossier du journal et niveau minimum](/fr/reference/tool-configuration/#logging) · [Flux de l’API locale](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md)

## Depuis un plugin

```js
ctx.logger.info("credits.count", { total: 3 })
```

`ctx.logger.debug`, `info`, `warn` et `error` acceptent une clé et un objet de paramètres facultatif. `ctx.logger.child("credits")` ajoute `credits` au `scope`.

Pour cette clé sans traduction, le terminal affiche `credits.count`, la console `credits.count 3`. Le fichier conserve `params.total`.

## Signaler un problème

Sur [Tangled](https://tangled.org/artwo.xyz/webette/issues), indiquez la version de webette, les étapes à reproduire, le résultat attendu, le résultat obtenu et la première erreur. Retirez les chemins personnels, identifiants, jetons et textes privés avant de joindre un extrait du journal.
