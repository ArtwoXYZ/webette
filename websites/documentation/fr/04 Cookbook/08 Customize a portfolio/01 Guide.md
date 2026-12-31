# Personnaliser un portfolio

[Ouvrez Mica](https://hub.webette.org/assets/portfolio/) et passez d’un projet à l’autre avec **←** et **→**. La première image de chaque projet donne sa couleur au fond. Vous allez ajouter votre projet au début de la série, changer sa fiche et signer le site.

## Ouvrir la cartouche Portfolio

Téléchargez la [cartouche Portfolio](https://hub.webette.org/fr/starters/portfolio/) et [insérez le ZIP](/fr/concept/learn-more/#inserer-le-zip). Nommez le dossier `mon-portfolio`.

Avant de confirmer, comparez les noms dans **Plugins inclus** à ceux de cette cartouche.

| [Plugin](/fr/reference/glossary/#plugin) | Rôle dans Portfolio |
| --- | --- |
| `entry-dates` | Lit la date de chaque projet. |
| `image-color` | Calcule la couleur de fond à partir de la première image. |
| `media-covers` | Associe chaque film à sa couverture. |
| `site-logo` | Repère votre logo ou votre symbole. |

N’acceptez la [cartouche](/fr/reference/glossary/#cartouche) que si vous faites confiance à sa provenance.

Choisissez **Test → Site web**. Ici, tous les chemins partent de `mon-portfolio`. Vous retrouverez aussi les exercices dans **Réglages → Guide du site**.

## Ajouter un projet

1. Dans **Dossier**, ouvrez `Projets` et créez `00 Mon projet`. Le préfixe `00` place le projet avant les exemples.
2. Déposez-y deux photos de couleurs bien différentes. Nommez-les d’après ce qu’elles montrent, avec un numéro au début. Le nom sans numéro sert de description aux lecteurs d’écran.
3. Revenez à l’accueil du portfolio. Ouvrez la première photo. Avec les flèches, vous passez maintenant d’une photo à l’autre dans le projet. **Échap** referme la visionneuse.

<figure class="example">
  <div class="files"><b>Projets</b><span class="folder new">00 Mon projet</span><span class="inside">01 Façade bleue.jpg</span><span class="inside">02 Porte jaune.jpg</span></div>
  <div class="swatches" role="img" aria-label="Une façade et une porte sur un fond bleu, comme la première image."><span></span><span></span></div>
  <figcaption>Dans Portfolio, chaque projet est une entrée de la collection Projets. Sa première image fixe la couleur de fond.</figcaption>
</figure>

Pour essayer l’autre fond, remplacez `02` par `00` dans le nom de la porte. La porte passe devant la façade et le fond prend sa couleur.

Le [plugin de couleur](https://hub.webette.org/fr/plugins/image-color/) a déjà calculé le nouveau fond quand le navigateur reçoit la page. Rétablissez `02`.

## Remplir la fiche

Dans le dossier de votre projet, ajoutez un fichier pour chaque information à afficher. Tous sont facultatifs.

| Fichier | Ce que vous y écrivez |
| --- | --- |
| `description.webt` | Un paragraphe, par exemple « Deux couleurs sur le chemin du marché. » |
| `tag.webt` | Un tag par ligne, par exemple `photo` et `architecture` sur deux lignes. |
| `created.webt` | Une date comme `2025-07-10`. |
| `04 Crédits.md` | Des liens et crédits en [Markdown](/fr/features/augmented-markdown/#ecrire-du-texte). |

Dans cet exemple, les numéros `01` et `02` servent aux photos et `03` au film. Portfolio regroupe les blocs de texte dans la fiche. Le numéro `04` classe les crédits parmi ces textes, sans ajouter une image à la série.

Appuyez sur **I** ou cliquez sur **Infos**. Le titre vient du dossier. Renommez-le `00 En chemin` pour vérifier.

Si vous avez ajouté `tag.webt`, les tags s’affichent dans la fiche et en bas de l’écran, sous les œuvres. Fermez la fiche avec **Échap**. Cliquez sur **#photo** sous les images pour ne parcourir que ces projets. Cliquez à nouveau sur le tag pour retirer le filtre.

Si les tags ne tiennent pas sur une ligne, le bouton **+** suivi d’un nombre ouvre la liste complète dans la fiche. **M** ouvre le menu du portfolio.

## Ajouter un film et sa couverture

À côté de vos photos, placez `03 Mon film.mp4` et `03 Mon film.jpg`. Les noms doivent être identiques jusqu’à l’extension, numéro compris. La couverture apparaît une seule fois et ouvre le film.

C’est votre JPEG qui sert d’affiche. Le plugin `media-covers` l’associe au film par son nom. Vous pouvez faire cet exercice sans installer FFmpeg.

Pour une vidéo publique sur Vimeo, gardez le JPEG. À la place du MP4, créez `03 Mon film.vimeo.txt` et mettez-y l’URL seule sur une ligne. Le site contacte Vimeo à l’ouverture du film.

## Changer le nom, le logo et les coordonnées

Dans [les informations du site](/fr/reference/site-settings/#titre-et-adresse), remplacez **Mica** par votre nom. Le dossier `_logo` est à côté de `Projets`.

- Laissez `_logo` sans image pour afficher le nom seul.
- Ajoutez `symbole.png` pour une image à côté du nom.
- Ajoutez `logo.svg` pour remplacer la signature entière. Le logo a priorité sur le symbole.
- Ajoutez `icone.png` pour choisir séparément l’icône de l’onglet.

Modifiez `01 À propos/01 Collection.md` et `02 Contact/01 Adresse.md`. Remplacez les deux occurrences de l’adresse d’exemple, dans le texte et après `mailto:`.

Retirez la note en italique. Ouvrez **Contact** depuis le menu et vérifiez le destinataire du lien.

Avant de [préparer une copie publique](/fr/cookbook/publish-a-folder/#preparer-une-copie), déplacez les exemples inutilisés **en dehors de `mon-portfolio`**. Si vous les posez juste à côté de `Projets`, webette peut encore en faire des pages. Conservez les crédits nécessaires aux œuvres utilisées.
