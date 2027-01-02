# Modèle de données et historique

Pour créer les pages de votre site, webette réunit les collections, les entrées, les index et leurs blocs dans un **[modèle de données](/fr/reference/glossary/#modele-de-donnees)**. Un plugin peut y ajouter, par exemple, le temps de lecture de chaque entrée.

Après **Générer**, vous pouvez consulter le modèle qui a servi à créer le site dans `.webette/build/model`. Gardez ce dossier sur votre ordinateur. Il contient, entre autres, les textes d’origine, les chemins de vos fichiers et les réglages des plugins.

Pour une recherche ou des filtres, webette propose aussi un [modèle public](#le-modele-public). C’est celui que votre thème peut partager avec les visiteurs.

## Retrouver les entrées et les index

Ouvrez le dossier `.webette` dans `mon-site`, puis `build` et `model`. Si vous ne voyez pas `.webette`, affichez les fichiers cachés dans votre gestionnaire de fichiers.

Dans **Mon site**, les noms des fichiers JSON reprennent les [slugs](/fr/reference/glossary/#slug) des entrées et des collections. Voici où les trouver, y compris si vous avez ajouté l’entrée **Contact** ou une introduction à **Ma collection**.

| Dans `.webette/build/model` | Ce qu’on y trouve |
| --- | --- |
| `site.json` | Vue d’ensemble, configuration, structure, collections, résumés d’[entrées](/fr/reference/glossary/#entree) et plugins chargés. |
| `entries/ma-collection/mon-entree.json` | Données détaillées de `Ma collection/01 Mon entrée`. |
| `indexes/root.json` | Blocs de l’accueil, dont `index/01 Accueil.md`. |
| `root-entries/contact.json` | Données de l’[entrée hors collection `Contact`](/fr/concept/everything-is-a-folder/#creer-une-page-de-contact). |
| `indexes/collections/ma-collection.json` | Après avoir [ajouté une introduction](/fr/features/navigation-and-indexes/#presenter-une-collection) dans `Ma collection/index`. |

Ouvrez `mon-entree.json`. `route` correspond à `/ma-collection/mon-entree/`.

Avec [un plugin qui calcule le temps de lecture](/fr/developers/plugin/#choisir-un-hook), `readingMinutes` figure au même niveau que `route`. Une valeur peut être disponible dans le détail sans apparaître dans le résumé de `site.json`.

## Blocs

`blocks` contient les blocs de l’entrée dans leur ordre de lecture. Dans `mon-entree.json`, ouvrez le premier, `blocks[0]`. Son champ `rawName` vaut `01 Texte.md`, son `type` vaut `markdown` et son `path` vaut `Ma collection/01 Mon entrée/01 Texte.md`.

| Champ | Contenu possible |
| --- | --- |
| `content.raw`, `content.ast`, `content.html` | Texte source, arbre du Markdown et HTML prêt pour le template. |
| `content.meta`, `content.variants` | Métadonnées et [variantes d’image](/fr/reference/media-settings/#choisir-une-variante). |
| `content.data` | Données structurées, par exemple les [liens d’un menu](/fr/reference/navigation-plans/#liste-manuelle). |
| `subBlocks` | Blocs d’un sous-dossier. |
| `skipRender` | Bloc écarté de la boucle de rendu habituelle. |

Si le contenu est dans le JSON mais manque dans la page, examinez [le contexte du layout](/fr/reference/template-context/#entree) et les conditions du partial. Si le fichier manque déjà dans le JSON, vérifiez son emplacement et son extension.

## Le modèle public

La cartouche **Portfolio** permet de retrouver un projet par son titre, par un tag ou par le nom d’une vidéo. Pour toutes ces recherches, le navigateur lit le même fichier, `webette.json`.

Pour obtenir ce fichier sur votre site, activez [le partage dans la console](/fr/reference/site-settings/#recherche-et-filtres) ou réglez [`site.publicModel`](/fr/reference/site-configuration/#site-et-collections) sur `true`. Avec **Test**, ouvrez `/webette.json` à l’adresse de l’aperçu. Après **Générer**, vous le trouverez dans `_public`.

| Dans `webette.json` | Ce que vous pouvez lire |
| --- | --- |
| `site` | Le titre et la langue du site. |
| `index` | L’adresse de l’accueil, ses médias et les passages choisis par le thème, si cet index existe. |
| `rootEntries` | Les entrées hors collection, comme **Contact**. |
| `collections` | Pour chaque collection, son nom, son slug, sa description si elle en a une, les données de son index s’il existe et la liste `entries` de ses entrées. |

Dans une entrée, `name` donne le titre affiché, `slug` le nom utilisé dans l’adresse et `route` l’adresse de la page. Vous trouverez aussi les tags (`tags`) et, lorsqu’ils existent, le résumé (`description`) et les dates (`createdAt`, `updatedAt`).

- `blocks` réunit les blocs image, audio et vidéo avec leur type, leur nom et leur adresse. Une image peut avoir une miniature (`thumbnail`) et une vidéo, une affiche (`poster`). Dans un dossier de médias, consultez `subBlocks`.
- `passages` contient le texte que le thème a choisi de partager. Pour relier un résultat à un intertitre, ajoutez `#` puis son `id` à l’adresse de la page.

Même pendant **Test**, les brouillons, les entrées non listées et les collections non listées sont absents de ce modèle. Une [page non listée](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) reste accessible par son adresse. Les pages de tags et les pages créées par un plugin ne sont pas des entrées supplémentaires.

Les plugins disposent de [`ctx.publicModel`](/fr/reference/write-a-plugin/#ongeneratepages) même si vous laissez le partage désactivé. Vous pouvez donc proposer un flux RSS sans mettre `webette.json` en ligne.

## Choisir les passages de texte

Dans [le thème du manuel](/fr/developers/templates/#partager-le-rendu-entre-les-layouts), ouvrez `_templates/layout/entry.hbs`. Remplacez la ligne `{{> blocks}}` par celle-ci.

```hbs
<div data-webette-text>{{> blocks}}</div>
```

Le thème indique ainsi à webette quelle partie de la page lire. Dans `webette.json`, retrouvez [**Mon autre entrée**](/fr/cookbook/write-a-first-post/) après l’avoir sortie des brouillons. Son intertitre **Le salon jaune** donne un passage avec trois champs.

```json
{
  "id": "le-salon-jaune",
  "heading": "Le salon jaune",
  "text": "Les fauteuils entourent une table ronde."
}
```

webette reprend le texte sans les balises HTML. Les titres de niveau 2 à 6 commencent un nouveau passage. Le texte qui précède le premier intertitre a un `id` et un `heading` vides.

Pour écarter un élément à l’intérieur de la zone choisie, ajoutez-lui `data-webette-ignore`. Cela le laisse sur la page. Pensez à relire le fichier avant de publier, surtout si votre thème reprend du texte d’une autre entrée.

[Ajouter une recherche au thème](/fr/cookbook/search-articles/)

## Suivre une modification

1. Relevez `createdAt`, `updatedAt` et `fingerprint` dans le JSON de l’entrée.
2. Cliquez sur **Générer** sans modifier les fichiers du site. Ces valeurs doivent rester stables.
3. Modifiez une phrase de `01 Texte.md`, enregistrez et cliquez de nouveau sur **Générer**. L’empreinte `fingerprint` et la date `updatedAt` changent. La première date `createdAt` reste la même.

Pour retrouver une entrée, webette cherche son slug sous l’adresse de sa collection dans le modèle précédent.

| Ce qui change | Effet sur les dates automatiques de l’entrée |
| --- | --- |
| Le texte, `name.webt` ou `description.webt` | `updatedAt` change. |
| Le numéro du dossier seul | L’adresse reste la même. Le chemin a changé, donc `updatedAt` change. |
| Seulement `tag.webt` | Les tags sont à jour. Les deux dates restent les mêmes. |
| [Export sans contenu](/fr/reference/command-line/#exporter-les-donnees) | L’export va dans `.webette/export`. Les dates de la dernière génération restent intactes. |
| Le slug de l’entrée ou l’adresse de sa collection | webette voit une nouvelle entrée et attribue les deux dates du jour. |

**Test** utilise un modèle temporaire, dans `.webette/preview-…/model`, que **Stop** efface avec l’aperçu. La date que vous voyez en testant un brouillon ne fixe donc pas sa date de création.

**Générer** enregistre le modèle qui servira à calculer les dates de la génération suivante. Si vous remettez une entrée en brouillon et générez le site, elle sort du modèle. La prochaine génération qui inclura cette entrée lui donnera de nouvelles dates.

**Publier** envoie les fichiers de la dernière génération. Cette opération laisse les dates intactes.

## Changer d’ordinateur

Pour conserver les dates automatiques, sauvegardez le dossier du site **avec ses fichiers cachés**. Si vous récupérez les sources avec Git, `.webette` est généralement exclu du dépôt.

1. Sur l’ancien ordinateur, arrêtez l’aperçu et copiez en privé tout le dossier `.webette/build/model`. `site.json` seul ne contient pas le détail des entrées.
2. Sur le nouvel ordinateur, remettez ce dossier au même endroit dans le site, avant la première génération. Si vous avez changé [`logging.dirName`](/fr/reference/tool-configuration/), utilisez ce nom à la place de `.webette`.
3. Cliquez sur **Générer**. Comparez `createdAt` dans `entries/ma-collection/mon-entree.json` avec votre sauvegarde.

Vous utilisiez une ancienne version de webette ? Laissez `_public/_model` en place et cliquez sur **Générer**. webette reprend l’historique, conserve l’ancien modèle dans `.webette/previous-model` et écrit le nouveau dans `.webette/build/model`.

## Conserver une date de publication

Pour imposer une date dans les sources, [utilisez le plugin de dates](/fr/features/tags-and-dates/#fixer-une-date). Tant que ses fichiers sont présents, les dates automatiques sont conservées dans `historyDates`.
