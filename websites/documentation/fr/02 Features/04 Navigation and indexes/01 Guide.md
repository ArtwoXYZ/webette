# Accueil et index de collection

L’**[index](/fr/reference/glossary/#index)** du site est sa page d’accueil. Celui d’une collection présente ses entrées. Par défaut, webette crée ces pages même sans dossier `index/`. Le réglage [Générer les pages d’index](/fr/reference/site-settings/#generation) s’applique aux deux.

## Présenter une collection

| Où placer les blocs | Page concernée |
| --- | --- |
| `index/` dans le dossier du site | Accueil |
| `index/` dans une collection | Index de cette collection |
| `index/` dans une sous-collection | Index de cette sous-collection |

Pour un texte de présentation au-dessus d’une liste, placez le texte dans `index/01 Introduction.md` **dans la collection**. Le [layout d’index](/fr/reference/template-context/#index-et-tags) choisit où afficher ces blocs par rapport aux entrées.

```md
Les horaires sont indiqués en heure locale.
```

Un texte placé directement parmi les dossiers d’entrées transforme la collection en [une seule entrée](/fr/features/site-folders/#une-seule-page-au-lieu-de-plusieurs).

## Ordre et visibilité des entrées

- Les [numéros des dossiers](/fr/reference/names-and-addresses/#ordre-de-lecture) déterminent l’ordre avec le tri par nom.
- `name.webt` change le [titre affiché](/fr/features/names-and-descriptions/) sans modifier l’adresse.
- [`unlisted.webt`](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) retire une entrée de la liste automatique. Sa page reste accessible.

## Modifier le menu ou la mise en page

Le [menu](/fr/cookbook/make-a-reading-list/) peut être commun à plusieurs pages. Le [layout d’accueil](/fr/cookbook/change-the-home-page/) permet de modifier uniquement la présentation de l’index du site.
