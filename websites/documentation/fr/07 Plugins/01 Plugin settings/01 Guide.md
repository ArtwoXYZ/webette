# Options des plugins

Dans [`webette.config.ts`](/fr/reference/site-configuration/#plugins), `plugins` indique les modules à charger. `pluginConfig` regroupe leurs options. Les deux champs sont au même niveau que `site`.

## Associer les options au plugin

| Champ | Contenu |
| --- | --- |
| `plugins` | Chemins des modules ou dossier de [chargement automatique](/fr/reference/write-a-plugin/#charger-un-plugin) |
| `pluginId` | Identifiant défini par le module JavaScript |
| `pluginConfig` | Un objet par identifiant. Les options disponibles sont décrites dans le `README.md` de chaque plugin. |

Pour limiter le [flux RSS](/fr/cookbook/offer-an-rss-feed/) à dix entrées, la clé est `rss`. Le module doit déjà être installé.

```ts
"plugins": ["_plugins/rss/rss.js"],
"pluginConfig": {
  "rss": { "limit": 10 }
}
```

Si ces champs existent déjà, ajoutez le chemin et la clé aux listes et objets existants. Un réglage dans `pluginConfig` n’active pas le plugin.

## Lire les options dans un hook

`ctx.thisPluginConfig` donne les options du plugin en cours. Ici, dans le module `rss`, `ctx.thisPluginConfig?.limit` vaut `10`. En l’absence d’options, `ctx.thisPluginConfig` vaut `undefined`.

## Option sans effet

Vérifiez l’identifiant exporté par le module. À défaut de `pluginId`, webette retient le nom du fichier sans extension pour une liste de chemins, ou le nom du sous-dossier pour le chargement automatique. Un identifiant en double interrompt la génération.
