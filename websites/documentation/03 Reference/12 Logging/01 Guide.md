# Logging

Open **Settings → Activity log** on the console. Look for the first error from the last run. Fix the file it names and choose **Test** or **Build** again.

The command line also prints messages. Add `--verbose` or `-v` to see debug details. To change the language for one command in a POSIX shell, try this from the repository root.

```sh
WEBETTE_LANG=en bun run packages/engine/src/cli.ts build starters/blog -v
```

## Files

Each site has its own activity log at `.webette/logs.jsonl` by default. The [tool file](/reference/tool-configuration/) controls the folder and minimum level. A log line stores a message key and values. The console can show that message in English or French.

Use `WEBETTE_LANG` to override the configured locale on the command line. `logging.locale` takes precedence over the system language. The language of your pages is a separate choice.

## Report a problem

Include the version, what you tried, the first relevant error and the smallest folder structure that reproduces the problem. Remove private names, paths, access tokens and content from a copy before sharing. Leave the original log with the site.

## For plugin authors

The logger exposes `debug`, `info`, `warn` and `error`, with a message key and optional values. A child logger keeps the same configuration and log file. The [local API](https://tangled.org/artwo.xyz/webette/blob/main/docs/local-api.md) also offers a log stream for clients.
