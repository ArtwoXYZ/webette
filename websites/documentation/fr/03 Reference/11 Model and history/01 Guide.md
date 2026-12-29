# Les données et l’historique

Après une génération, ouvrez `_public/_model` dans votre explorateur de fichiers. Vous y trouverez une copie des données du site. Elle est utile pour examiner une page ou comparer deux générations. Corrigez les fichiers d’origine pour modifier votre site. webette remplacera les fichiers exportés à la prochaine génération.

## Retrouver une page

- `site.json` décrit le site et ses collections.
- `entries/posts/first-light.json` décrit une entrée de la collection `posts`.
- `root-entries/about.json` décrit une entrée à la racine.
- `indexes/root.json` et `indexes/collections/posts.json` contiennent les index personnalisés quand les dossiers correspondants existent.

Cherchez la propriété `route` de l’entrée, puis parcourez ses `blocks`. Chaque bloc a un `type`, un identifiant et un chemin. Selon son type, vous trouverez aussi `content.html`, `content.meta`, `content.data`, `content.variants` ou des blocs imbriqués dans `subBlocks`. Le modèle de page peut laisser de côté un bloc qui figure dans les données.

## Suivre une modification

1. Générez le site et ouvrez le fichier JSON d’une entrée. Relevez les valeurs de `createdAt`, `updatedAt` et `fingerprint`.
2. Relancez la génération. Si le contenu est resté identique, ses dates n’ont pas changé.
3. Modifiez une phrase et générez à nouveau. L’empreinte `fingerprint` change et la date `updatedAt` avance. L’entrée garde son `createdAt` d’origine.

webette lit les données précédentes avant de les remplacer. Pour retrouver une entrée, il utilise l’adresse de sa collection et le nom court de l’entrée. Déplacer une entrée ou changer son nom court peut donc faire repartir l’historique. Si vous changez d’ordinateur et tenez à ces dates, gardez une copie des données.

## Choisir la date de publication

Pour reprendre un article dont vous connaissez la date, utilisez l’[extension Dates des pages](/fr/features/tags-and-dates/). Les fichiers de dates ont priorité tant qu’ils sont présents. Les valeurs automatiques restent dans `historyDates` pour que vous puissiez les retrouver en retirant les fichiers.

## Garder ces informations sur votre ordinateur

Les fichiers exportés peuvent contenir des chemins locaux, des textes d’origine et des réglages. L’aperçu local bloque l’accès à `_model`. Laissez ce dossier à l’écart quand vous [mettez le site en ligne](/fr/cookbook/publish-a-folder/). Faites une génération complète, en particulier après un aperçu ou une lecture de la structure seule.
