# Cartouche Portfolio

[Télécharger Portfolio](https://hub.webette.org/fr/starters/portfolio/) · [Voir Mica](https://hub.webette.org/assets/portfolio/) · [Insérer le ZIP](/fr/concept/learn-more/#inserer-le-zip)

## Projets

Dans cette cartouche, la collection `Projets` regroupe les entrées du portfolio. Chaque sous-dossier est un projet. Ses images et vidéos forment la série visible en plein écran. Ses blocs de texte apparaissent dans la fiche.

| Dans le dossier du projet | Effet |
| --- | --- |
| Nom du dossier sans numéro | Titre du projet |
| `01 Façade.jpg` | Le numéro donne l’ordre. Le nom sans numéro ni extension fournit le texte alternatif |
| `description.webt` | Résumé |
| `tag.webt` | Un tag par ligne. Un clic sur le tag active ou retire le filtre |
| `created.webt` | [Date du projet](/fr/features/tags-and-dates/#fixer-une-date) |
| `.md` | Crédits et liens de la fiche en [Markdown](/fr/features/augmented-markdown/) |

## Films et couvertures

| Fichiers côte à côte | Effet |
| --- | --- |
| `03 Film.mp4` + `03 Film.jpg` | Une seule vignette. Le JPEG sert d’affiche sans FFmpeg |
| `03 Film.vimeo.txt` + `03 Film.jpg` | URL publique Vimeo seule dans le fichier texte. La connexion à Vimeo se fait à l’ouverture du film |

Le plugin `media-covers` associe les fichiers par nom, numéro compris. Gardez une seule couverture par film. `image-color` tire la couleur de fond de la première image du projet.

## Nom, logo et coordonnées

| Emplacement | Rôle |
| --- | --- |
| [`site.title`](/fr/reference/site-settings/#titre-et-adresse) | Nom affiché en l’absence de logo |
| `_logo/symbole.png` | Symbole à côté du nom et icône de l’onglet |
| `_logo/logo.svg` | Remplace le nom et le symbole dans l’en-tête |
| `_logo/icone.png` | Icône de l’onglet indépendante du logo |
| `01 À propos/01 Collection.md` | Présentation |
| `02 Contact/01 Adresse.md` | Adresse visible et cible du lien `mailto:` |

Le plugin `site-logo` reconnaît les fichiers directement dans `_logo/`, par priorité décroissante — PNG, WebP, JPG, JPEG, SVG.

## Recherche et raccourcis

Le menu utilise [`webette.json`](/fr/reference/site-settings/#recherche-et-filtres) pour rechercher les titres, le texte des fiches, les tags et les noms des blocs image et vidéo.

| Touche | Action |
| --- | --- |
| `←`, `→` | Projet précédent ou suivant. Dans la visionneuse, média précédent ou suivant |
| `I` | Fiche du projet |
| `M` | Menu |
| `Échap` | Fermer le panneau ou la visionneuse |

Avant publication, déplacez les projets inutilisés hors du dossier du site. Conservez les crédits des œuvres que vous utilisez.
