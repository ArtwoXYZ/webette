# Noms, slugs et adresses

Le dossier `Articles/01 Mon article` donne une page à l’adresse `/articles/mon-article/`. Changer le numéro déplace la page dans la liste. Changer les mots du dossier peut modifier l’adresse. Pour corriger seulement le titre visible, utilisez [name.webt](/fr/features/names-and-descriptions/#changer-le-titre).

## Champs à utiliser

| Besoin | Champ et exemple |
| --- | --- |
| Retrouver le dossier sur le disque | `path` → `Articles/01 Mon article` |
| Garder le préfixe de tri | `rawName` → `01 Mon article` |
| Lire le nom sans numéro | `name` → `Mon article` |
| Lire le titre personnalisé | `displayName` si `name.webt` existe |
| Identifier l’entrée dans sa collection | `slug` → `mon-article` |
| Écrire un lien HTML | `route` → `/articles/mon-article/` |

Dans un template, le [helper displayName](/fr/reference/template-helpers/#noms-et-valeurs) choisit le titre personnalisé ou le nom ordinaire. Utilisez `route` pour les liens, même si vous connaissez le slug.

## Ordre de lecture

Avec le tri par nom, `2. Ma page` précède `10. Mon article`. Pour obtenir le titre, webette retire le numéro initial ainsi que les espaces, points, tirets et traits de soulignement qui le suivent. Un dossier appelé simplement `2026` garde son numéro comme titre. Pour un bloc, l’extension disparaît aussi. `03 Ma photo.jpg` donne **Ma photo**.

Un [tri par date](/fr/reference/site-configuration/#tri) peut changer l’ordre sans toucher aux noms.

## Calcul du slug

webette retire les accents décomposables, convertit `ß`, `æ` et `œ` en `ss`, `ae` et `oe`, puis passe en minuscules. Chaque suite de caractères autres que `a–z` et `0–9` devient un tiret. Les tirets aux extrémités disparaissent. Si rien ne reste, le slug vaut `untitled`.

`01 Ma page d’été` donne `ma-page-d-ete`. Pour un titre dans un autre alphabet, vous pouvez garder un nom court en alphabet latin sur le disque et mettre le titre complet dans `name.webt`.

## Conflits et sous-dossiers

Deux dossiers voisins `Café` et `Cafe` demandent tous les deux `cafe`. webette ajoute un numéro. Si `Cafe-2` existe aussi, le second café reçoit `cafe-3`. Une collection garde la priorité sur une entrée voisine. Deux routes explicitement configurées à la même adresse arrêtent le build.

Les collections `Projets/Photos` et `Archives/Photos` peuvent toutes deux finir par `/photos/`. Leur `slug` reste unique dans le site. `routeSlug` indique le segment local quand il diffère. Pour [lier une page en Markdown](/fr/features/augmented-markdown/#lier-deux-pages), précisez le chemin de la collection, par exemple `[Ma photo](collection: Archives/Photos, entry: Ma photo)`.

## Dossiers réservés

`index` fournit une [introduction](/fr/features/navigation-and-indexes/#introduire-une-rubrique). Les noms qui commencent par `.` ou `_` restent hors des pages ordinaires. Les cartouches utilisent notamment `_templates` pour le thème, `_plugins` pour les plugins et `_assets` pour les [médias d’une collection](/fr/features/collection-assets/#preparer-le-dossier). `_public` contient le résultat du build.

## Noms portables

Pour un dossier créé par la console ou un [fichier de cartouche](/fr/reference/cartridge-format/#zip-refuse), évitez les espaces aux extrémités, les noms commençant ou finissant par un point, les caractères de contrôle et `< > : " / \ | ? *`. Les noms Windows `CON`, `PRN`, `AUX`, `NUL`, `COM1` à `COM9` et `LPT1` à `LPT9` sont réservés, même avec une extension.
