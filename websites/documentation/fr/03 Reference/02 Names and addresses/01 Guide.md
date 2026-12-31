# Noms, slugs et adresses

L’[entrée](/fr/reference/glossary/#entree) `Ma collection/01 Mon entrée` a pour adresse `/ma-collection/mon-entree/`.

Changer le numéro déplace l’entrée dans la liste. Changer les mots du dossier peut modifier l’adresse. Pour corriger seulement le titre visible, utilisez [name.webt](/fr/features/names-and-descriptions/#changer-le-titre).

## Champs à utiliser

| Besoin | Champ et exemple |
| --- | --- |
| Retrouver le dossier sur le disque | `path` → `Ma collection/01 Mon entrée` |
| Garder le préfixe de tri | `rawName` → `01 Mon entrée` |
| Lire le nom sans numéro | `name` → `Mon entrée` |
| Lire le titre personnalisé | `displayName` si `name.webt` existe |
| Identifier l’entrée dans sa collection | `slug` → `mon-entree` |
| Écrire un lien HTML | `route` → `/ma-collection/mon-entree/` |

Dans un template, le [helper displayName](/fr/reference/template-helpers/#noms-et-valeurs) choisit le titre personnalisé ou le nom ordinaire. Utilisez `route` pour les liens, même si vous connaissez le [slug](/fr/reference/glossary/#slug).

### Quel nom écrire dans un lien ?

Supposons que `name.webt` contienne « Mes premiers semis ». Le dossier s’appelle toujours `01 Mon entrée`.

| Où vous écrivez | Exemple |
| --- | --- |
| Dans un bloc Markdown | `[Mes premiers semis](collection: Ma collection, entry: Mon entrée)` |
| Dans le template de l’index, à l’intérieur de `{{#each entries}}` | `<a href="{{route}}">{{displayName this}}</a>` |
| Résultat visible dans les deux cas | **Mes premiers semis** → `/ma-collection/mon-entree/` |

Dans la destination Markdown, webette cherche d’abord le nom complet du dossier, puis son nom sans numéro, puis son slug ou son identifiant. Le texte entre crochets est à vous. Si vous modifiez le titre plus tard, le helper du template reprend le nouveau titre. Votre lien Markdown conserve le texte que vous aviez écrit.

## Ordre de lecture

Avec le tri par nom, `2. Ma page` précède `10. Mon entrée`.

Pour obtenir le titre, webette retire le numéro initial ainsi que les espaces, points, tirets et traits de soulignement qui le suivent. Un dossier appelé simplement `2026` garde son numéro comme titre.

Pour un bloc, l’extension disparaît aussi. `03 Ma photo.jpg` donne **Ma photo**.

Un [tri par date](/fr/reference/site-configuration/#tri) peut changer l’ordre sans toucher aux noms.

## Calcul du slug

webette retire les accents décomposables, convertit `ß`, `æ` et `œ` en `ss`, `ae` et `oe`, puis passe en minuscules. Chaque suite de caractères autres que `a–z` et `0–9` devient un tiret. Les tirets aux extrémités disparaissent.

Si rien ne reste, le slug vaut `untitled`.

`01 Ma page d’été` donne `ma-page-d-ete`. Pour un titre dans un autre alphabet, vous pouvez garder un nom court en alphabet latin sur le disque et mettre le titre complet dans `name.webt`.

## Conflits et sous-dossiers

Deux dossiers voisins `Café` et `Cafe` demandent tous les deux `cafe`. webette ajoute un numéro. Si `Cafe-2` existe aussi, le second café reçoit `cafe-3`.

Une collection garde la priorité sur une entrée voisine. Deux [routes](/fr/reference/glossary/#route) explicitement configurées à la même adresse arrêtent le build.

Les collections `Projets/Photos` et `Archives/Photos` peuvent toutes deux finir par `/photos/`. Leur `slug` reste unique dans le site.

`routeSlug` indique le segment local quand il diffère. Pour [lier une page en Markdown](/fr/features/augmented-markdown/#lier-deux-pages), précisez le chemin de la collection, par exemple `[Ma photo](collection: Archives/Photos, entry: Ma photo)`.

## Dossiers réservés

`index` fournit une [introduction](/fr/features/navigation-and-indexes/#presenter-une-collection). Les noms qui commencent par `.` ou `_` restent hors des pages ordinaires.

Les cartouches utilisent notamment `_templates` pour le thème, `_plugins` pour les plugins et `_assets` pour les [médias d’une collection](/fr/features/collection-assets/#preparer-le-dossier). `_public` contient le résultat du build.

## Noms portables

Pour un dossier créé par l’application ou un [fichier de cartouche](/fr/reference/cartridge-format/#zip-refuse), évitez les espaces aux extrémités, les noms commençant ou finissant par un point, les caractères de contrôle et `< > : " / \ | ? *`.

Les noms Windows `CON`, `PRN`, `AUX`, `NUL`, `COM1` à `COM9` et `LPT1` à `LPT9` sont réservés, même avec une extension.
