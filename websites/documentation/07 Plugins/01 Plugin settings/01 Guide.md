# Plugin options

In [`webette.config.ts`](/reference/site-configuration/#plugins), `plugins` lists the modules to load. `pluginConfig` holds their options. Both fields sit alongside `site`.

## Match settings to a plugin

| Field | Contents |
| --- | --- |
| `plugins` | Module paths or a folder for [automatic discovery](/reference/write-a-plugin/#load-a-plugin) |
| `pluginId` | Identifier defined by the JavaScript module |
| `pluginConfig` | One object per identifier. The plugin’s `README.md` describes its options. |

To limit the [RSS feed](/cookbook/offer-an-rss-feed/) to ten entries, use the key `rss`. The module must already be installed.

```ts
"plugins": ["_plugins/rss/rss.js"],
"pluginConfig": {
  "rss": { "limit": 10 }
}
```

If these fields exist, add the path and key to the existing list and object. Adding settings to `pluginConfig` alone won’t activate the plugin.

## Read options inside a hook

`ctx.thisPluginConfig` provides the current plugin’s options. Here, in the `rss` module, `ctx.thisPluginConfig?.limit` is `10`. Without options, `ctx.thisPluginConfig` is `undefined`.

## An option has no effect

Check the identifier exported by the module. If there is no `pluginId`, webette uses the filename without its extension for a list of paths, or the subfolder name for automatic discovery. Duplicate identifiers stop the build.
