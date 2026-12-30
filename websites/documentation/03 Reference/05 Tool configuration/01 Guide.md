# Tool configuration

Use `webette.tool.ts` for settings that apply across sites. The [site configuration](/reference/site-configuration/) holds your theme, content and media choices.

To choose a file explicitly, set `WEBETTE_TOOL_CONFIG` to an absolute path or a path relative to your working directory. Otherwise webette looks for the tool file in the supplied tool root, the working directory and the engine package. It uses the first match. A selected file must load as a default export.

```ts
export default {
  logging: { level: "info", locale: "en", dirName: ".webette" },
  serve: { port: 0, liveReloadIntervalMs: 1000, watcherDebounceMs: 300 },
  build: {
    outputDirName: "_public",
    overwrite: "replace-files",
    includeDrafts: true,
    generateIndex: true,
    protectAssets: true,
  },
};
```

## Logging

The levels run from `debug` to `info`, `warn` and `error`. Choose `en` or `fr` as the locale. The [activity log](/reference/logging/) is stored inside the site folder.

## Preview

`port` selects the listening port. The browser refreshes as soon as the new page is ready. While nothing changes, `liveReloadIntervalMs` sets how long the browser waits before checking again. `watcherDebounceMs` is the delay after file changes before rebuilding. Both delays are in milliseconds. Use `build.includeDrafts` to control drafts during previews. A full build always excludes drafts.

## Output

Keep `outputDirName` and `logging.dirName` separate. Give each a folder reserved for webette inside the site. Keep your own files and templates outside both.

- `overwrite: "none"` refuses to build over an existing output folder.
- `overwrite: "replace-all"` renders beside the output and switches folders once rendering succeeds.
- `overwrite: "replace-files"` renders first, then updates files in place and prunes old pages and assets. Previews use this mode.

A plugin can register additional files. Never store your only copy of a file in the output folder. webette can remove it on the next build.

## Other build options

- `generateIndex` writes the home page and collection indexes.
- `prettyPrint` formats generated HTML.
- `protectAssets` places an index page in asset directories to discourage browsing. A file is still accessible by its URL.
- `writeHtaccess` and `writeNginxSample` create [server configuration files](/features/sitemap-and-server-settings/).
- `exportModel.only` limits output to the model. `readContent: false` reads structure alone. Use these modes with `build`. A preview needs real pages.

## Check the active values

The engine on its own starts with port `4174` and `replace-all`. The [repository’s tool file](https://tangled.org/artwo.xyz/webette/blob/main/packages/engine/webette.tool.ts) selects port `4173`, `replace-files` and both server files. In both cases the log follows the terminal language unless you override it. A setting saved in the app can override its corresponding value for one site. Command line options apply to the current run.
