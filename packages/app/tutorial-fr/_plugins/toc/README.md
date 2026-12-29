# Sommaire

**Name**: Sommaire
**Author**: webette
**License**: MIT
**Version**: 1.0.0

Un fichier vide `toc.webt` dans le dossier d’une entrée ajoute la liste des titres de la page. Pour essayer, ouvrez `02 Exemples/02 Carnet de voyage`. L’extension lit les identifiants dans le HTML final. Les liens fonctionnent même si deux titres sont identiques. Les exemples de code sont ignorés.

Le site charge ce dossier avec `plugins: { dir: "_plugins" }`. Ces réglages sont facultatifs.

```ts
pluginConfig: {
  toc: { forAllEntries: false, minLevel: 2, maxLevel: 4, loadStyle: true },
},
```

Le modèle de l’article affiche `{{#if entry.hasToc}}{{> toc}}{{/if}}`. Le fichier `wrapper.hbs` place `{{#if entry.hasToc}}{{{tocStyle}}}{{/if}}` dans l’en-tête du document. Si vous préférez écrire votre propre CSS, réglez `loadStyle` sur `false`.
