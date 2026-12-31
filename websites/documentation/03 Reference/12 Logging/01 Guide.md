# Activity log

The activity log records [previews](/reference/glossary/#preview) and [builds](/reference/glossary/#build). Use it to find the file that stopped a page from building or check whether webette loaded a plugin.

## Read the latest operation

Under **Settings → Activity log**, find the most recent preview or build. Start with the first error for that operation. It often gives a path and, for templates, a line number.

Fix the source and save it. If the preview has stopped, press **Test** again.

If the build succeeded, check warnings too. When webette [skips the reading time plugin](/features/troubleshooting/#the-plugin-does-nothing), the entry appears without a duration under the title.

## Terminal

Add `-v` or `--verbose` to a [CLI command](/reference/command-line/#choose-the-folder) for details including the time and the component involved.

```sh
bun run packages/engine/src/cli.ts build ../my-site -v
```

To run one command in English in a POSIX shell, put `WEBETTE_LANG=en` before `bun`. The variable takes priority over `logging.locale`, then the system language. Choose the [language of your pages](/reference/site-settings/#title-and-address) separately.

## Log file

Each line of `.webette/logs.jsonl` is a JSON object. `level` gives severity, `scope` the component, `messageKey` the message and `params` the values.

The app can translate the same event. Set the folder and minimum level under [logging](/reference/tool-configuration/#logging).

## From a plugin

Use `ctx.logger.debug`, `info`, `warn` or `error` with a message key and an optional object of parameters. A logger created with `ctx.logger.child("credits")` keeps the same file and settings.

The [local API](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md) also offers a stream of log events.

## Report a problem

When [filing a webette issue](https://tangled.org/artwo.xyz/webette/issues), include your webette version, steps to reproduce, expected and actual results and the first error. If possible, include a small example with just the files needed to reproduce the problem.

Share only the necessary files. Remove personal paths, credentials, tokens and private writing from any copy of the log.
