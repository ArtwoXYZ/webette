# Modèle de données et historique

Le [build](/fr/reference/glossary/#build) écrit une description du site dans `_public/_model`. Utilisez-la pour savoir ce que le moteur a lu et ce qu’un plugin a ajouté.

Modifiez les sources du site pour corriger le résultat. Le prochain build remplacera le JSON.

## Retrouver les entrées et les index

Après **Générer** ou la commande [`build`](/fr/reference/command-line/#generer-le-site), ouvrez `_model` dans le dossier de sortie. Le serveur d’aperçu en bloque l’accès.

Prenons un site qui réunit la collection `Ma collection`, son entrée `01 Mon entrée` et une entrée hors collection, `Ma page`. Les noms des fichiers JSON reprennent leurs [slugs](/fr/reference/glossary/#slug).

| Dans `_model` | Ce qu’on y trouve |
| --- | --- |
| `site.json` | Vue d’ensemble, configuration, structure, collections, résumés d’[entrées](/fr/reference/glossary/#entree) et plugins chargés. |
| `entries/ma-collection/mon-entree.json` | Données détaillées de `Ma collection/01 Mon entrée`. |
| `indexes/root.json` | Introduction écrite dans `index`. |
| `root-entries/ma-page.json` | Détail de l’entrée `Ma page` située à la racine du site. |
| `indexes/collections/ma-collection.json` | Après avoir [ajouté une introduction](/fr/features/navigation-and-indexes/#presenter-une-collection) dans `Ma collection/index`. |

Ouvrez `mon-entree.json`. `route` correspond à `/ma-collection/mon-entree/`.

Avec [un plugin qui calcule le temps de lecture](/fr/developers/plugin/#choisir-un-hook), `readingMinutes` figure au même niveau que `route`. Une valeur peut être disponible dans le détail sans apparaître dans le résumé de `site.json`.

## Blocs

`blocks` contient les fichiers de l’entrée dans leur ordre de lecture. Dans le premier bloc de l’entrée, `rawName` vaut `01 Texte.md`, `type` vaut `markdown` et `path` indique le chemin depuis le dossier du site.

| Champ | Contenu possible |
| --- | --- |
| `content.raw`, `content.ast`, `content.html` | Texte source, arbre du Markdown et HTML prêt pour le template. |
| `content.meta`, `content.variants` | Métadonnées et [variantes d’image](/fr/reference/media-settings/#choisir-une-variante). |
| `content.data` | Données structurées, par exemple les [liens d’un menu](/fr/reference/navigation-plans/#liste-manuelle). |
| `subBlocks` | Blocs d’un sous-dossier. |
| `skipRender` | Bloc écarté de la boucle de rendu habituelle. |

Si le contenu est dans le JSON mais manque dans la page, examinez [le contexte du layout](/fr/reference/template-context/#entree) et les conditions du partial. Si le fichier manque déjà dans le JSON, vérifiez son emplacement et son extension.

## Suivre une modification

1. Relevez `createdAt`, `updatedAt` et `fingerprint` dans le JSON de l’entrée.
2. Relancez le build sans modifier les sources. Ces valeurs doivent rester stables.
3. Modifiez une phrase de `01 Texte.md`, enregistrez et relancez le build. L’empreinte `fingerprint` et la date `updatedAt` changent. La première date `createdAt` reste la même.

Pour retrouver une entrée, webette cherche son slug sous l’adresse de sa collection dans le modèle précédent.

| Ce qui change | Effet sur les dates automatiques de l’entrée |
| --- | --- |
| Le texte, `name.webt` ou `description.webt` | `updatedAt` change. |
| Le numéro du dossier seul | L’adresse reste la même. Le chemin a changé, donc `updatedAt` change. |
| Seulement `tag.webt` | Les tags sont à jour. Les deux dates restent les mêmes. |
| [Export sans contenu](/fr/reference/command-line/#exporter-les-donnees) d’une entrée avec du texte | `createdAt` reste identique. `updatedAt` change quand le texte disparaît du modèle, puis quand il revient au build suivant. |
| Le slug de l’entrée ou l’adresse de sa collection | webette voit une nouvelle entrée et attribue les deux dates du jour. |

**Test** et **Générer** remplacent tous deux le modèle local. Un brouillon visible pendant **Test** a donc déjà une date. Si vous lancez ensuite **Générer** avec `draft.webt` en place, le modèle perd cette entrée. Sa prochaine apparition lui donnera de nouvelles dates.

**Publier** lit ce modèle pour préparer la copie publique et le laisse intact.

Ces informations ne permettent pas de restaurer un ancien texte. Gardez une sauvegarde de vos sources.

## Changer d’ordinateur

Un clone Git qui exclut `_public` apporte les sources, mais aucune date automatique. Pour conserver celles du dernier modèle, procédez avant le premier **Test** ou **Générer** sur la nouvelle machine.

1. Sur l’ancien ordinateur, arrêtez l’aperçu. Faites une copie privée du dossier `_public/_model` **entier**. `site.json` seul ne contient pas le détail des entrées et des blocs.
2. Sur le nouvel ordinateur, reprenez les mêmes sources. Replacez ce dossier à l’intérieur de `_public`. Si le site [utilise un autre dossier de sortie](/fr/reference/tool-configuration/), utilisez ce dossier à la place.
3. Lancez **Générer**. Comparez `createdAt` dans `entries/ma-collection/mon-entree.json` avec votre sauvegarde.

Pour signaler un problème, extrayez seulement les champs utiles. `site.json` contient par exemple `rootDir`, le chemin du site sur votre ordinateur, et `content.raw` peut dévoiler un texte en préparation.

## Conserver une date de publication

Pour imposer une date dans les sources, [utilisez le plugin de dates](/fr/features/tags-and-dates/#fixer-une-date). Tant que ses fichiers sont présents, les dates automatiques sont conservées dans `historyDates`.

Le modèle peut inclure des chemins locaux, des réglages et des textes d’origine. Pour mettre en ligne le site, [préparez une copie publique](/fr/cookbook/publish-a-folder/#preparer-une-copie) qui exclut `_model`.
