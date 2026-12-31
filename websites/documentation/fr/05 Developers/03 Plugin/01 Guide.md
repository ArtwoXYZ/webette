# Écrire un plugin

Ajoutons « 1 min de lecture » à **Mon entrée**. Le calcul se fera à chaque build. Le navigateur recevra le résultat dans le HTML.

Partez du [thème de la leçon précédente](/fr/developers/templates/#verifier-le-theme) ou décompressez [Mon site (ZIP)](/assets/downloads/mon-site.zip) dans un dossier vide nommé `mon-site`, à côté du [dépôt webette](/fr/developers/first-site/#installer-le-moteur). Arrêtez l’aperçu.

## Choisir un hook

Un **[plugin](/fr/reference/glossary/#plugin)** est un module JavaScript que webette charge pendant le build. Un **[hook](/fr/reference/glossary/#hook)** est une fonction que le moteur appelle à un moment précis de ce build.

Pour estimer la durée de lecture, il faut connaître tous les blocs de texte d’une entrée. À quel moment sont-ils disponibles ?

- `onScan` donne les chemins des fichiers. Le moteur n’a pas encore lu les textes.
- `transformBlock` reçoit les blocs un par un.
- [`transformEntry`](/fr/reference/write-a-plugin/#transformentry) reçoit l’entrée avec tous ses blocs déjà traités, avant le rendu du template. C’est le hook qui nous convient.

## Décrire le plugin

Dans `mon-site`, créez `_plugins/reading-time`. Le chargeur lit quatre champs dans l’en-tête du README. Laissez leurs noms en anglais et ne sautez aucune ligne entre eux.

**`_plugins/reading-time/README.md`**

```md
**Name**: Temps de lecture
**Version**: 1.0.0
**Author**: webette
**License**: Apache-2.0

Estime la durée de lecture des textes à 200 mots par minute.
```

## Calculer la durée

À côté du README, créez le module suivant. Son hook `transformEntry` reçoit deux arguments.

- `entry` contient les données de l’entrée ou de l’index. On reconnaît un index à `entry.isIndex`.
- `ctx` décrit le build en cours. `ctx.readContent` indique si le moteur lit le contenu des fichiers.

**`_plugins/reading-time/reading-time.js`**

```js
export default {
  pluginId: "reading-time",
  transformEntry(entry, ctx) {
    if (!ctx.readContent || entry.isIndex) return
    const text = entry.blocks
      .filter(block => !block.skipRender &&
        (block.type === "markdown" || block.type === "text"))
      .map(block => block.content?.raw ?? "")
      .join(" ")
    const words = text.match(/\S+/g)?.length ?? 0
    if (words) entry.readingMinutes = Math.ceil(words / 200)
  },
}
```

Le plugin ignore les index et les builds qui sautent la lecture des fichiers. Il garde les blocs Markdown et texte qui participent au rendu.

La dernière ligne [ajoute un champ à l’entrée](/fr/reference/write-a-plugin/#ordre-des-hooks). Elle arrondit la durée à la minute supérieure. Pour 200 mots, `readingMinutes` vaut `1`. Pour 201 mots, il vaut `2`.

Cette estimation compte les groupes de caractères séparés par des espaces dans les sources, y compris les signes de Markdown isolés. Elle se limite aux blocs de premier niveau.

Pour du code, des légendes ou des sous-dossiers, adaptez la règle à votre site.

## Activer le plugin

Dans votre propre site, ajoutez le chemin du module au tableau `plugins` dans `webette.config.ts`. Le plugin s’exécute avec vos droits sur l’ordinateur. Lisez son code avant de l’activer.

Dans le site du manuel, seul le tableau `plugins` est nouveau. Voici le fichier complet pour que vous puissiez le comparer au vôtre. Gardez les chemins que vous avez choisis pour vos templates.

**`webette.config.ts`**

```ts
export default {
  "site": {
    "title": "Mon site",
    "lang": "fr"
  },
  "templates": {
    "root": "_templates",
    "assets": {
      "dir": "assets",
      "publicBase": "/assets"
    },
    "default": {
      "wrapper": "wrapper/wrapper.hbs",
      "layout": "layout/entry.hbs",
      "index": "layout/index.hbs",
      "notFound": "layout/not-found.hbs",
      "accessForbidden": "layout/access-forbidden.hbs"
    }
  },
  "plugins": [
    "_plugins/reading-time/reading-time.js"
  ],
  "tags": {
    "generatePages": false
  }
};
```

## Afficher le résultat

Le champ `readingMinutes` vient du plugin. Le bloc `{{#if}}` évite d’afficher une durée sur une page composée uniquement de photos.

**`_templates/layout/entry.hbs`**

```hbs
<article>
  {{#if collection}}
    <a href="{{collection.route}}">← {{displayName collection}}</a>
  {{/if}}
  <h1>{{displayName entry}}</h1>
  {{#if entry.readingMinutes}}
    <small>{{entry.readingMinutes}} min de lecture</small>
  {{/if}}
  {{> blocks}}
</article>
```

## Tester le plugin

Depuis `webette`, lancez le build.

```sh
bun run packages/engine/src/cli.ts build ../mon-site
```

1. Dans `_public/_model/entries/ma-collection/mon-entree.json`, cherchez `"readingMinutes": 1`. Le résumé dans `site.json` ne contient pas ce champ.
2. Dans `_public/ma-collection/mon-entree/index.html`, cherchez `1 min de lecture` sous le titre.
3. Pour vérifier le calcul, remplacez provisoirement `200` par `10` dans le plugin. Relancez le build. La durée augmente. Rétablissez `200` et relancez le build.

Si le champ manque dans le JSON, [vérifiez le chargement du plugin](/fr/features/troubleshooting/#le-plugin-ne-fait-rien). Si seul le texte manque dans la page, vérifiez le layout et `entry.readingMinutes`.

Vous pouvez [emballer le site et son plugin ensemble](/fr/developers/cartridge/#preparer-le-dossier) ou explorer [les autres hooks](/fr/reference/write-a-plugin/#ordre-des-hooks).
