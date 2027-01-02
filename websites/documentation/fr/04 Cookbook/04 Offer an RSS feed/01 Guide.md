# Flux RSS

Le [plugin RSS](https://hub.webette.org/fr/plugins/rss/) génère `feed.xml` à la racine du site généré. Il utilise le modèle public en mémoire. Le partage de `webette.json` peut rester désactivé.

## Préparer le site

[Installez le plugin](/fr/features/plugins/#installer-un-plugin) et indiquez l’adresse publique du site dans `site.url`. Dans `webette.config.ts`, les champs `plugins` et `pluginConfig` sont au même niveau que `site`.

```ts
"plugins": ["_plugins/rss/rss.js"],
"pluginConfig": { "rss": { "collections": ["infos"], "limit": 12 } },
```

| `pluginConfig.rss` | Valeur par défaut | Effet |
| --- | --- | --- |
| `collections` | Toutes les collections | Liste de [slugs](/fr/reference/glossary/#slug) à inclure |
| `includeRoot` | Oui sans sélection | `true` ajoute les entrées hors collection à la sélection |
| `limit` | `20` | Nombre maximal d’entrées, de 1 à 500 |

## Détection du flux

Dans `<head>` du [wrapper](/fr/reference/template-context/#wrapper).

```html
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS">
```

## Vérifier le flux

`_public/feed.xml` contient les entrées par date de création décroissante. Les brouillons et les entrées non listées en sont exclus, y compris pendant **Test**.

| Dans `<item>` | Source |
| --- | --- |
| `<title>` | Titre affiché |
| `<link>` et `<guid>` | Adresse complète de la page. Un changement d’adresse crée un nouvel identifiant |
| `<description>` | `description.webt`, si présent |
| `<pubDate>` | [Date de création](/fr/features/tags-and-dates/#fixer-une-date), même si la mise en ligne est plus récente |
