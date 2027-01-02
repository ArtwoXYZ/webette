# Noms, slugs et adresses

`Infos/01 Horaires/` → `/infos/horaires/` → `_public/infos/horaires/index.html`

## Champs à utiliser

| Champ de `entry` | Valeur | Usage |
| --- | --- | --- |
| `path` | `Infos/01 Horaires` | Chemin depuis le dossier du site |
| `rawName` | `01 Horaires` | Nom complet du dossier |
| `name` | `Horaires` | Nom sans numéro |
| `displayName` | `Horaires d’ouverture` | Titre facultatif lu dans [`name.webt`](/fr/features/names-and-descriptions/) |
| `slug` | `horaires` | Clé unique dans la collection |
| `route` | `/infos/horaires/` | Adresse à utiliser dans les liens HTML |

### Quel nom écrire dans un lien ?

| Où | Lien |
| --- | --- |
| [Markdown](/fr/features/augmented-markdown/#lier-deux-pages) | `[Horaires d’ouverture](collection: Infos, entry: Horaires)` |
| [Handlebars](/fr/reference/handlebars/) · `{{#each entries}}` | `<a href="{{route}}">{{displayName this}}</a>` |

Dans une destination Markdown, webette cherche d’abord le nom complet, puis le nom sans numéro, puis le slug ou l’identifiant. Le libellé entre crochets reste celui que vous écrivez. `displayName` suit les changements de titre.

## Ordre de lecture

- Le tri par nom compare les nombres entiers. `2. Photos` précède `10. Vidéos`. Un [tri par date](/fr/reference/site-configuration/#tri) peut changer cet ordre.
- Pour obtenir `name`, webette retire le numéro initial et les espaces, points, tirets ou traits de soulignement qui le suivent. Un nom entièrement numérique comme `2026` est conservé.
- Pour un bloc, l’extension disparaît aussi. `02 Portrait.webp` → `Portrait`.

## Calcul du slug

1. Retrait des accents décomposables. `ß`, `æ` et `œ` deviennent `ss`, `ae` et `oe`.
2. Passage en minuscules. Chaque suite de caractères hors `a–z` et `0–9` devient un seul tiret.
3. Retrait des tirets aux extrémités. Si le résultat est vide, le slug vaut `untitled`.

`01 Cœur d’été` → `coeur-d-ete`

## Conflits et sous-dossiers

webette réserve d’abord les slugs demandés, puis numérote les doublons dans l’ordre de lecture. Renommer ou déplacer un dossier peut donc changer l’adresse d’un autre.

| Dossier | Sans le troisième dossier | Avec les trois dossiers |
| --- | --- | --- |
| `01 Café` | `cafe` | `cafe` |
| `02 Cafe` | `cafe-2` | `cafe-3` |
| `03 Cafe-2` | — | `cafe-2` |

### Collections voisines

Une collection a priorité sur une entrée voisine. Deux collections ayant la même [route configurée](/fr/reference/site-configuration/#site-et-collections) bloquent la génération.

Les slugs des collections sont uniques dans tout le site. `routeSlug` indique le segment local quand il diffère du slug.

| Dossier | `slug` | `routeSlug` | `route` |
| --- | --- | --- | --- |
| `Archives/Photos` | `photos` | absent | `/archives/photos/` |
| `Projets/Photos` | `photos-2` | `photos` | `/projets/photos/` |

## Dossiers réservés

- `index/` — [Blocs de l’accueil ou d’un index de collection](/fr/features/navigation-and-indexes/).
- `_assets/` — [Médias de la collection](/fr/features/collection-assets/).
- `.` ou `_` en début de nom — dossier exclu des entrées et collections par défaut.

Les dossiers des templates, des plugins et du site généré dépendent de la [configuration](/fr/reference/site-configuration/).

## Noms portables

Pour les dossiers créés par l’application et les [fichiers d’une cartouche](/fr/reference/cartridge-format/#zip-refuse), évitez les espaces aux extrémités, les points au début ou à la fin, les caractères de contrôle et `< > : " / \ | ? *`.

Noms réservés sous Windows, même avec une extension — `CON`, `PRN`, `AUX`, `NUL`, `COM1`–`COM9`, `LPT1`–`LPT9`.
