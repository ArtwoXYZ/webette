# Activity log

## Read the latest operation

**Settings → Activity log** · The first error in the latest preview or build often points to the file to fix. A successful build may include warnings, for example when webette skips a plugin.

## Terminal

`-v`, `--verbose` · time, component and message details in the [CLI](/reference/command-line/).

```sh
bun run packages/engine/src/cli.ts build "/path/to/site" -v
```

Log language, in priority order · `WEBETTE_LANG` → [`logging.locale`](/reference/tool-configuration/#logging) → system language.

## Log file

`.webette/logs.jsonl` · one JSON object per line.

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

| Field | Value |
| --- | --- |
| `timestamp` | UTC date and time |
| `level` | `debug`, `info`, `warn`, `error` |
| `scope` | Component that logged the message |
| `messageKey` | Message identifier shared across languages |
| `params` | Message parameters. The missing file here is `_plugins/credits/README.md`. |

[Log folder and minimum level](/reference/tool-configuration/#logging) · [Local API stream](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md)

## From a plugin

```js
ctx.logger.info("credits.count", { total: 3 })
```

`ctx.logger.debug`, `info`, `warn` and `error` take a key and an optional parameter object. `ctx.logger.child("credits")` adds `credits` to the `scope`.

For this untranslated key, the terminal shows `credits.count` and the app shows `credits.count 3`. The file retains `params.total`.

## Report a problem

On [Tangled](https://tangled.org/artwo.xyz/webette/issues), include your webette version, steps to reproduce, expected and actual results, and the first error. Remove personal paths, credentials, tokens and private text before attaching log excerpts.
