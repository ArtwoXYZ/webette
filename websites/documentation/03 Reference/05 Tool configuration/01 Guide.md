# webette.tool.ts

`webette.tool.ts` sets shared options for sites built with this installation. For a single site, use [console settings](/reference/site-settings/) or [`webette.config.ts`](/reference/site-configuration/).

## Which file loads?

`WEBETTE_TOOL_CONFIG` selects a specific file by absolute path or a path relative to the launch directory. Otherwise, the engine looks for `webette.tool.ts` in this order.

1. Tool folder, if provided by the caller
2. Directory where webette was started
3. Engine package

The first matching file must export a default object. Missing keys retain internal defaults. Switching sites in the app leaves the launch directory unchanged.

## Logging

| `logging` | Values | Internal default |
| --- | --- | --- |
| `level` | `debug`, `info`, `warn`, `error` | `info` |
| `locale` | `en`, `fr` · `WEBETTE_LANG` takes priority | System language |
| `dirName` | Folder for the [log](/reference/logging/) and local model in the site | `.webette` |

## Serve

| Key in `serve` | Built-in value and effect |
| --- | --- |
| `port` | `4174`. Use `0` to pick a free port. |
| `liveReloadIntervalMs` | `1000`. Maximum wait before the next check. A successful build refreshes the page immediately. |
| `watcherDebounceMs` | `150`. Delay in milliseconds to group several quick saves. |

### Why is the port 4173?

The file supplied in the repository overrides internal defaults with `port: 4173`, `watcherDebounceMs: 300` and `overwrite: "replace-files"`. Site settings and `--port` take precedence.

## Build and existing files

`build.outputDirName` defaults to `"_public"`. Use a folder separate from `logging.dirName` and keep source files out of it.

| `build.overwrite` | If the output folder exists |
| --- | --- |
| `"none"` | Refuse to replace it. |
| `"replace-all"` | Built-in default. Prepare the new version alongside it, then switch folders on success. |
| `"replace-files"` | Update files in place after rendering and remove obsolete output. |

**Test** uses a temporary folder even with `"none"`. **Publish** uses the last build.

## Other build options

| `build` | Default | Effect |
| --- | --- | --- |
| `includeDrafts` | `true` | Drafts in previews only |
| `generateIndex` | `true` | Automatic indexes |
| `prettyPrint` | `true` | Indented HTML |
| `protectAssets` | `true` | Index page in media folders. Individual files remain accessible |
| `writeHtaccess`, `writeNginxSample` | `false` | [Apache and Nginx files](/features/sitemap-and-server-settings/#server-files) |
| `exportModel.only` | `false` | Export only the model |
| `readContent` | `true` | When `false`, export the structure only, without reading block contents |

A [model-only export](/reference/command-line/#export-data) preserves existing pages. Before changing `logging.dirName`, keep the [history](/reference/model-and-history/) and the last build’s file record.

## Configuration example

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
