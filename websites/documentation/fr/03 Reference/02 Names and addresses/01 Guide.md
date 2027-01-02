# Noms, slugs et adresses

L’[entrée](/fr/reference/glossary/#entree) `Ma collection/01 Mon entrée` a pour adresse `/ma-collection/mon-entree/`.

Avec le tri par défaut, changer le numéro déplace l’entrée dans la liste. Changer le reste du nom du dossier peut modifier l’adresse de sa page. Pour corriger seulement le titre visible, utilisez [name.webt](/fr/features/names-and-descriptions/#changer-le-titre).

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

Supposons que `name.webt` contienne « Mettre du texte en gras ». Le dossier s’appelle toujours `01 Mon entrée`.

| Où vous écrivez | Exemple |
| --- | --- |
| Dans un bloc Markdown | `[Mettre du texte en gras](collection: Ma collection, entry: Mon entrée)` |
| Dans le template de l’index, à l’intérieur de `{{#each entries}}` | `<a href="{{route}}">{{displayName this}}</a>` |
| Résultat visible dans les deux cas | **Mettre du texte en gras** → `/ma-collection/mon-entree/` |

Dans la destination Markdown, webette cherche d’abord le nom complet du dossier, puis son nom sans numéro, puis son slug ou son identifiant. Le texte entre crochets est à vous. Si vous modifiez le titre plus tard, le helper du template reprend le nouveau titre. Votre lien Markdown conserve le texte que vous aviez écrit.

## Ordre de lecture

Avec le tri par nom, webette lit le numéro entier. Le dossier `2. Mon entrée` précède donc `10. Mon autre entrée`.

Pour obtenir le titre, webette retire le numéro initial ainsi que les espaces, points, tirets et traits de soulignement qui le suivent. Un dossier appelé simplement `2026` garde son numéro comme titre.

Pour un bloc, l’extension disparaît aussi. `02 Le salon jaune.webp` donne **Le salon jaune**.

Un [tri par date](/fr/reference/site-configuration/#tri) peut changer l’ordre sans toucher aux noms.

## Calcul du slug

webette retire les accents décomposables, convertit `ß`, `æ` et `œ` en `ss`, `ae` et `oe`, puis passe en minuscules. Chaque suite de caractères autres que `a–z` et `0–9` devient un tiret. Les tirets aux extrémités disparaissent.

Si rien ne reste, le slug vaut `untitled`.

Ainsi, `01 Mon entrée` donne `mon-entree`. Pour un titre dans un autre alphabet, vous pouvez garder un nom court en alphabet latin sur le disque et mettre le titre complet dans `name.webt`.

## Conflits et sous-dossiers

À chaque génération, webette recalcule les slugs à partir des noms de dossiers. Si deux noms donnent le même slug, webette ajoute un numéro pour les distinguer.

Dans **Ma collection**, `01 Mon entrée` et `02 Mon entree` ne se distinguent que par leur numéro et un accent. Les deux donnent `mon-entree`. Voici ce qui se passe si vous ajoutez une troisième entrée dont le nom se termine déjà par `-2`.

| Dossier | Au départ | Après l’ajout de `03 Mon entree-2` |
| --- | --- | --- |
| `01 Mon entrée` | `mon-entree` | `mon-entree` |
| `02 Mon entree` | `mon-entree-2` | `mon-entree-3` |
| `03 Mon entree-2` | absent | `mon-entree-2` |

Le lien `/ma-collection/mon-entree-2/` ouvre maintenant **la troisième entrée**. webette réserve d’abord les noms demandés, puis attribue les suffixes dans l’ordre où il rencontre les dossiers. Inverser les numéros des deux premiers dossiers pourrait aussi changer celui qui reçoit `mon-entree`.

Pour garder des liens stables, choisissez des noms bien distincts, par exemple `01 Mon entrée` et `02 Mon autre entrée`. Si vous voulez afficher le même titre sur les deux pages, utilisez [`name.webt`](/fr/features/names-and-descriptions/#changer-le-titre).

### Collections voisines

Une collection garde la priorité sur une entrée voisine. Si vous avez choisi la même [route](/fr/reference/glossary/#route) pour deux collections, la génération s’arrête. Donnez-leur des [adresses distinctes dans la configuration](/fr/reference/site-configuration/#site-et-collections) ou retirez l’une des règles.

Prenons deux collections appelées **Photos** dans des dossiers différents. Sur un site qui ne contient que ces deux branches, voici ce que vous trouverez dans `.webette/build/model/site.json`.

| Dossier | `slug` | `routeSlug` | `route` |
| --- | --- | --- | --- |
| `Archives/Photos` | `photos` | absent | `/archives/photos/` |
| `Projets/Photos` | `photos-2` | `photos` | `/projets/photos/` |

Ici, webette rencontre d’abord **Archives**. Le suffixe `-2` distingue les deux collections dans le modèle. Chacune peut garder `photos` dans l’adresse puisqu’elles ont des parents différents.

`routeSlug` indique le segment local quand il diffère. Pour [lier une page en Markdown](/fr/features/augmented-markdown/#lier-deux-pages), précisez le chemin de la collection, par exemple `[Ma photo](collection: Archives/Photos, entry: Ma photo)`.

## Dossiers réservés

Le dossier `index` fournit les [blocs de l’index du site ou d’une collection](/fr/features/navigation-and-indexes/#presenter-une-collection). Dans une collection, `_assets` est réservé à ses [médias](/fr/features/collection-assets/#preparer-le-dossier). Par défaut, les noms qui commencent par `.` ou `_` ne créent ni entrée ni collection.

Dans **Mon site**, les templates se trouvent dans `_templates` et les fichiers générés dans `_public`. Ces chemins dépendent de la [configuration du site](/fr/reference/site-configuration/). Le dossier des plugins est aussi configurable. Le parcours développement utilise `_plugins`.

## Noms portables

Pour un dossier créé par l’application ou un [fichier de cartouche](/fr/reference/cartridge-format/#zip-refuse), évitez les espaces aux extrémités, les noms commençant ou finissant par un point, les caractères de contrôle et `< > : " / \ | ? *`.

Les noms Windows `CON`, `PRN`, `AUX`, `NUL`, `COM1` à `COM9` et `LPT1` à `LPT9` sont réservés, même avec une extension.
