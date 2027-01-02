# Activity log

The activity log records [previews](/reference/glossary/#preview) and [builds](/reference/glossary/#build). Use it to find the file that stopped a page from building or check whether webette loaded a plugin.

## Read the latest operation

Under **Settings → Activity log**, find the most recent preview or build. Start with the first error for that operation. It often gives a path and, for templates, a line number.

Fix the source and save it. If the preview has stopped, press **Test** again.

If the build succeeded, check warnings too. When webette [skips the reading time plugin](/features/troubleshooting/#the-plugin-does-nothing), the entry appears without a duration under the title.

## Terminal

Add `-v` or `--verbose` to a [CLI command](/reference/command-line/#choose-the-folder) for details including the time and the component involved.

```sh
bun run packages/engine/src/cli.ts build "/path/to/my-site" -v
```

To run one command in English in a POSIX shell, put `WEBETTE_LANG=en` before `bun`. The variable takes priority over `logging.locale`, then the system language. Choose the [language of your pages](/reference/site-settings/#title-and-address) separately.

## Log file

Each line of `.webette/logs.jsonl` is a JSON object. `level` gives severity, `scope` the component, `messageKey` the message and `params` the values.

For example, when the `credits` plugin has no README, the log contains this line.

```json
{"timestamp":"2026-12-31T18:29:34.377Z","level":"warn","scope":"webette.cli.build.build","messageKey":"build.pluginMissingReadme","params":{"folder":"credits"}}
```

The English message reads “Plugin 'credits' has no README.md and was skipped. A README.md is required for all plugins.” The key `build.pluginMissingReadme` identifies the problem in both languages. `params.folder` gives you the folder to check.

[Choose the log directory and minimum level](/reference/tool-configuration/#logging).

## From a plugin

Use `ctx.logger.debug`, `info`, `warn` or `error` with a message key and an optional object of parameters. A logger created with `ctx.logger.child("credits")` keeps the same file and settings.

webette records custom keys even if it has no translation for them.

```js
ctx.logger.info("credits.count", { total: 3 })
```

The terminal shows `credits.count`. The app’s log adds the value after the key, `credits.count 3`. The JSONL file keeps the name `total` and the value in `params`.

The [local API](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md) also offers a stream of log events.

## Report a problem

When [filing a webette issue](https://tangled.org/artwo.xyz/webette/issues), include your webette version, steps to reproduce, expected and actual results and the first error. If possible, include a small example with just the files needed to reproduce the problem.

Share only the necessary files. Remove personal paths, credentials, tokens and private writing from any copy of the log.
