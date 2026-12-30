# Mica

Mica est le portfolio d’un atelier de graphisme imaginaire. Les noms, les
projets et l’adresse de contact sont des exemples.

## Démarrer

Décompressez `mica-projet.zip` si vous avez reçu l’archive. Dans webette,
choisissez **Dossier → Choisir un dossier…** et ouvrez le dossier qui contient
`webette.config.ts`. Mica utilise quatre extensions locales. Ouvrez uniquement
un projet dont vous connaissez la provenance.

Lancez **Test** et ouvrez le site avec la touche **Site web**.
Dans `Projets`, créez `00 Mon projet` et déposez-y une photo.
Conservez toujours au moins un projet avec une image ou un film.

La [notice en français](_guide/fr) propose cinq essais. Vous pouvez lire
chaque fichier avec un éditeur de texte. An [English guide](_guide/en) is
also included. The sample site itself is in French.

- Les numéros au début des noms règlent l’ordre des projets et des images.
- Ouvrez une image pour l’agrandir. Les touches gauche et droite changent de
  projet sur le site, de média dans la visionneuse. Échap ferme la vue.
- Enregistrez une vidéo et sa couverture côte à côte, par exemple
  `01 Film.mp4` et `01 Film.jpg`. Une vidéo seule fonctionne aussi.
- Les fichiers `tag.webt`, `description.webt` et `created.webt` sont facultatifs.
  Un fichier Markdown peut compléter la fiche du projet.
- Pour ajouter une page au menu, créez un dossier à côté de `Projets` et
  placez-y un fichier de texte.

## Votre nom et votre logo

Dans **Réglages du site → Informations du site**, remplacez Mica par votre
nom. Il reste dans le titre de l’onglet et sur le lien vers l’accueil.
Le contenu de [`_logo`](_logo) détermine ce qui apparaît en haut de chaque page.

| Dans l’en-tête | Dans le dossier |
| --- | --- |
| Votre nom seul | Retirez les images nommées `symbole` et `logo`. |
| Un symbole et votre nom | Retirez le logo et remplacez la fleur par votre image, par exemple `symbole.png`. |
| Votre logo seul | Déposez `logo.svg` ou `logo.png`. Le logo prend la place du symbole et du nom. |

Vous pouvez aussi déposer `icone.png` pour l’onglet du navigateur. Sans ce
fichier, seul le symbole affiché à côté du nom sert d’icône. Gardez un
fichier par usage. PNG, WebP, JPEG et SVG conviennent. Conservez l’extension
de votre image quand vous la renommez. Choisissez un dessin lisible sur
fond blanc et recadrez les marges inutiles autour du dessin.

## Mettre le site en ligne

Avant de publier, remplacez les exemples, le texte de présentation et
**les deux occurrences de l’adresse**
dans [Contact](02%20Contact/01%20Adresse.md). Le lien ouvre la messagerie
de la personne qui clique. Il n’y a ni formulaire ni service externe.

**Publier → Préparer une copie** prépare les fichiers pour votre hébergeur.
Conservez l’original pour modifier votre site.

## Pour aller plus loin

`_templates` contient les modèles, le style et la navigation.
Les quatre extensions locales sont activées dans `webette.config.ts`.
Elles s’exécutent pendant la génération.

- [Image color](_plugins/image-color/README.md) calcule la couleur moyenne de
  la première image. Le modèle garde un fond neutre si le traitement
  d’images est indisponible.
- [Media covers](_plugins/media-covers/README.md) associe une couverture à
  un film et prépare les images fixes des animations.
- [Entry dates](_plugins/entry-dates/README.md) lit les dates de vos projets.
- [Site logo](_plugins/site-logo/README.md) prépare le logo et l’icône de
  l’onglet sans publier les fichiers d’origine.

L’aperçu fonctionne sans connexion à Internet. Les polices et les images
sont dans le dossier. Le navigateur lit les vidéos directement.

## Crédits

Principe du portfolio d’après le site de Romain « Artwo » Rouault.
Modèles, styles, scripts et extensions du projet webette sous Apache 2.0.
Textes, affiches, natures mortes, animation Écho et timbres d’exemple du
projet webette sous CC BY 4.0. Police DM Sans sous SIL Open Font License 1.1.
Les licences sont dans `_starter` et celle de la police accompagne le
fichier dans `_templates/assets`. Vos propres créations vous appartiennent.
