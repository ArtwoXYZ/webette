# Noms et adresses

Prenons le dossier `02 Un été à Dieppe` dans la collection `01 Carnets`. webette retient plusieurs formes du même nom.

- `rawName` reprend le nom du dossier sur le disque, `02 Un été à Dieppe`.
- `name` enlève le numéro de classement et donne `Un été à Dieppe`.
- `slug` donne la forme courte `un-ete-a-dieppe`.
- `route` donne l’adresse depuis la racine du site, `/carnets/un-ete-a-dieppe/`.
- `displayName` contient le titre facultatif inscrit dans `name.webt`. Il laisse l’adresse intacte.

## Ordre de lecture

webette compare les nombres en début de nom. `2. Nord` précède donc `10. Sud`. Pour obtenir le titre, webette enlève le nombre ainsi que les espaces, points, tirets et traits de soulignement qui le suivent. Un dossier appelé simplement `2026` garde son numéro comme titre. Pour faire figurer une date au début d’un titre plus long, indiquez le titre dans `name.webt`.

Pour un bloc, l’extension permet à webette de choisir comment lire le fichier. Elle disparaît du titre. Le bloc `03 La jetée.jpg` s’appelle donc **La jetée**.

## Adresse

webette passe le nom en minuscules, enlève les accents décomposables et remplace chaque suite de caractères en dehors de `a–z` et `0–9` par un tiret. Il retire les tirets au début et à la fin. Si le résultat est vide, il utilise `untitled`. Vous pouvez choisir un nom court en alphabet latin pour le dossier et conserver la graphie d’origine dans `name.webt`.

Deux dossiers voisins, `Café` et `Cafe`, donneraient la même adresse. webette ajoute alors un numéro. Si `Cafe-2` existe déjà, le deuxième café reçoit `cafe-3`. Une collection garde son adresse quand une entrée voisine porte le même nom. Si vous imposez deux fois la même adresse, webette arrête la génération et indique le conflit.

`Travail/Photos` et `Vacances/Photos` se terminent tous deux par `/photos/`. Indiquez le chemin complet pour viser le bon album, par exemple `[Un jour de repos](collection: Vacances/Photos, entry: Dimanche)`. Dans les modèles, utilisez `route` pour les liens. Le `slug` d’une collection est unique dans tout le site. Vous pouvez vérifier les [données du site](/fr/reference/model-and-history/) après un déplacement.

## Dossiers réservés

Utilisez `index` pour un texte d’introduction, `_templates` pour les modèles, `_assets` pour les [médias d’une collection](/fr/features/collection-assets/) et `_public` pour les fichiers produits. Les dossiers cachés et les noms qui commencent par un trait de soulignement restent à l’écart des pages ordinaires.

Voir [Titres et descriptions](/fr/features/names-and-descriptions/) pour modifier ce que les lecteurs voient.
