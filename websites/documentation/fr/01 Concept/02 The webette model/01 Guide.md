# Comment webette lit le site

Quand webette lit vos dossiers, il en fait une description structurée. C’est le **modèle de données** du site. Les modèles de page s’en servent pour produire le HTML. Une extension peut y puiser les dernières publications pour composer un flux RSS.

## Du nom du dossier au lien

Voici les informations que webette conserve pour le dossier `Lettres/01 Au petit jour`.

| Champ | Valeur |
| --- | --- |
| `rawName` | `01 Au petit jour` |
| `name` | Au petit jour |
| `path` | `Lettres/01 Au petit jour` |
| `slug` | `au-petit-jour` |
| `route` | `/lettres/au-petit-jour/` |

Le chemin `path` situe le dossier sur votre ordinateur. L’adresse `route` permet aux lecteurs d’ouvrir la page. Pour créer un lien, utilisez cette adresse complète. Le nom court `slug` sert à identifier l’entrée.

## Retrouvez le contenu

Le modèle réunit les réglages, les collections, les entrées à la racine et les index personnalisés. Chaque entrée contient des blocs dans l’ordre de lecture. Un bloc indique son type, son chemin et son contenu. Une image peut préciser ses dimensions. Un bloc Markdown fournit le texte d’origine et le HTML.

La clé `structure` reproduit l’arborescence. Les listes `collections` et `rootEntries` facilitent les parcours. Dans un modèle de page, utilisez `entry` pour l’entrée, `blocks` pour ses blocs et `collection` pour la collection éventuelle. La variable `model` donne accès à l’ensemble du site.

## Regardez le résultat

Ouvrez `_public/_model/site.json` avec un éditeur de texte et cherchez l’adresse d’une page que vous connaissez. Dans `_model/entries`, retrouvez le fichier qui décrit ses blocs. Les entrées à la racine sont dans `_model/root-entries` et les index personnalisés dans `_model/indexes`.

Ces fichiers contiennent des informations locales, dont des chemins et l’historique des dates. Gardez-les sur votre ordinateur. Pour corriger une page, modifiez le fichier d’origine. webette réécrit les données à la prochaine génération.

Voir [Les données et l’historique](/fr/reference/model-and-history/).
