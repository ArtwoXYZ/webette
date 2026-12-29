# Écrire une extension

Une extension peut lire les données du site, ajouter une fonction aux modèles, écrire un fichier ou créer une page. Si vous cherchez une extension existante, consultez les [téléchargements](/fr/features/plugins/).

## Préparer le dossier

Créez un dossier dans `_plugins` à la racine du site. Il doit contenir un module JavaScript au format ESM et un fichier `README.md`. Décrivez le rôle de l’extension dans ce dernier. Ajoutez les quatre lignes suivantes en remplaçant les valeurs par les vôtres. Conservez les noms des champs en anglais.

```md
**Name**: Tampon
**Version**: 1.0.0
**Author**: Camille
**License**: Apache-2.0
```

Donnez au fichier JavaScript le nom du dossier, par exemple `_plugins/stamp/stamp.js`. Il exportera un objet contenant les fonctions de votre choix. Pour charger les extensions du dossier, ajoutez les champs suivants à votre configuration `webette.config.ts`.

```ts
export default {
  plugins: { dir: "_plugins" },
  pluginConfig: { stamp: { text: "Fait main" } },
};
```

Pour une sélection explicite, écrivez `plugins: ["_plugins/stamp/stamp.js"]`. Relisez le code avant de l’activer. Chaque extension s’exécute avec vos droits sur l’ordinateur. Une erreur de chargement ou de rendu interrompt la génération et laisse en place la version précédente.

## Choisir une étape

- `onInit(ctx)` intervient après le chargement de la configuration, avant la lecture des dossiers.
- `onScan(site, ctx)` reçoit la structure et les premières adresses, avant la lecture du contenu. Modifiez le site sur place ou renvoyez-en un autre.
- `onResolved(site, ctx)` reçoit le contenu avant le calcul des dates et l’export. Vous pouvez aussi modifier ou remplacer le site à cette étape.
- `transformBlock(block, ctx)` intervient sur les blocs en parcourant les sous-blocs en profondeur. Modifiez le bloc ou renvoyez-en un nouveau. Le contexte précise l’entrée et sa collection éventuelle.
- `transformEntry(entry, ctx)` intervient sur chaque entrée après ses blocs. Modifiez l’entrée ou renvoyez-en une autre. Le contexte précise la collection.
- `extendTemplates(handlebars, ctx)` permet d’enregistrer des fonctions et des fragments avant la compilation des modèles.
- `onGeneratePages(site, ctx)` intervient après les pages de mots-clés et avant le plan du site. Utilisez `ctx.renderPage` pour créer des [pages supplémentaires](#creer-une-page).
- `onBuilt(site, ctx)` intervient quand la génération locale est terminée sur le disque. Une erreur à cette étape laisse le site généré en place. webette saute cette étape pendant les aperçus, les exports de données seuls et la préparation d’une copie avec **Publier**, ainsi qu’après un échec du rendu.

## Le contexte des fonctions

Dans `onBuilt`, vous disposez de la racine du site, du journal, de l’identifiant et des réglages de l’extension ainsi que des entrées publiques de `sitemap`. Chacune comporte `loc`, `source` et parfois `lastmod`. Utilisez `await ctx.readState()` et `await ctx.saveState(value)` pour lire et remplacer les données JSON de l’extension dans `.webette/plugins`. La fonction `extendTemplates` peut également lire cet état. Gardez les jetons d’accès hors de ces fichiers et de la configuration.

Aux étapes précédentes, `ctx` fournit les champs suivants.

- `rootDir` donne le chemin absolu du site et `env` la configuration de l’outil chargée depuis `webette.tool.ts`.
- `logger` est le journal de l’extension.
- `readContent` indique si la génération peut lire le contenu des blocs.
- `exportDir` indique l’emplacement temporaire des données de cette génération.
- `preview` vaut `true` pendant l’aperçu, y compris au premier passage.
- `modelOnly` vaut `true` pour un export des données seules. Dans ce cas, évitez d’écrire des pages ou des médias.
- `writeOutput(relativePath, textOrBytes)` ajoute un fichier, par exemple `await ctx.writeOutput("feed.xml", xml)`. Son chemin doit rester dans le dossier de sortie. Un fichier déjà présent ne peut pas être écrasé.
- `pluginId` désigne l’extension et `thisPluginConfig` donne accès à ses réglages.
- `addExpectedOutput(relativePath)` et `addExpectedDir(relativeDir)` indiquent les fichiers et les dossiers à garder lors du nettoyage.
- `addReservedRoute(segment)` réserve une adresse à la racine. Appelez cette fonction dans `onInit`, `onScan` ou `onResolved`. Dans `onGeneratePages`, les adresses sont déjà fixées.

Les fonctions de transformation reçoivent aussi `collection` et, pour les blocs, `entry`. Seule `onGeneratePages` reçoit `renderPage`.

## Conserver les fichiers de l’extension

Avec `overwrite: "replace-files"`, webette retire les fichiers qui ne font plus partie du site. Pour conserver une image, utilisez par exemple `addExpectedOutput("assets/images/plugins/foo/thumb.webp")`. Pour tout un dossier, utilisez `addExpectedDir("assets/images/plugins/foo")`.

Les chemins partent du dossier de sortie. Chaque rendu passe par un dossier temporaire. Évitez les chemins qui imposent `_public`. Les fichiers créés avec `writeOutput` ou `renderPage` sont déjà déclarés automatiquement.

## Ajouter une fonction ou un fragment

Dans `extendTemplates(handlebars, ctx)`, utilisez `handlebars.registerHelper("nom", fn)` pour une fonction et `handlebars.registerPartial("nom", texte)` pour un fragment. Un modèle de page supplémentaire peut aussi être enregistré comme fragment puis appelé par son nom.

Chaque génération utilise sa propre instance de Handlebars. Les ajouts n’existent que pour ce passage. Si vous modifiez un fichier local importé, webette le relit à la prochaine génération.

## Essayer avec un fichier texte

Enregistrez cet exemple dans `_plugins/stamp/stamp.js`, à côté du README. L’extension ajoute un fichier texte à chaque génération complète et pendant l’aperçu. Un export des données seules le laisse de côté.

```js
export default {
  pluginId: "stamp",
  async onGeneratePages(site, ctx) {
    const text = ctx.thisPluginConfig?.text ?? site.site.title
    await ctx.writeOutput("stamp.txt", text)
  },
}
```

Cliquez sur **Générer** et ouvrez `_public/stamp.txt`. Avec la configuration ci-dessus, le fichier contient **Fait main**.

## Créer une page

Dans `onGeneratePages`, appelez `await ctx.renderPage(options)` avec une adresse `route` relative à la racine, le nom du modèle `layoutName` et, si nécessaire, un objet `context` contenant les données de la page.

webette transforme l’adresse en chemin sous le dossier de sortie. Les données de `context` complètent celles des pages ordinaires. L’option `layoutName` garde la priorité sur une propriété du même nom dans `context`. webette écrit `index.html` à cette adresse, applique les réglages de présentation et ajoute le script d’actualisation en mode aperçu. La page est déclarée pour le nettoyage des fichiers.

Utilisez `entry` pour `layout/entry.hbs` ou `welcome` pour `layout/welcome.hbs`. Pour fournir votre propre modèle, enregistrez-le dans `extendTemplates` avec `handlebars.registerPartial("mon-modele", texte)` puis indiquez `layoutName: "mon-modele"`.

### Réserver une adresse

Appelez `ctx.addReservedRoute("my-plugin")` dans `onInit` pour réserver le premier segment de l’adresse. En cas de conflit, webette choisit un autre nom court pour l’entrée ou la collection et affiche un avertissement.

### Exemple avec le modèle de billet

Cet exemple utilise le modèle `layout/post.hbs` et crée la page `/my-plugin/`.

```js
export default {
  pluginId: "my-plugin",

  onInit(ctx) {
    ctx.addReservedRoute("my-plugin");
  },

  async onGeneratePages(site, ctx) {
    await ctx.renderPage({
      route: "/my-plugin/",
      layoutName: "post",
      context: {
        entry: { name: "My Plugin Page", route: "/my-plugin/" },
        blocks: [
          {
            id: "intro",
            type: "markdown",
            name: "intro",
            content: { html: "<p>Hello from my plugin!</p>" },
          },
        ],
      },
    });
  },
};
```
