# Ajouter du son ou une vidéo

Un fichier audio ou vidéo forme un [bloc](/fr/reference/glossary/#bloc). Glissez-le dans le dossier de l’entrée où vous voulez l’écouter ou le regarder. Le [thème](/fr/reference/glossary/#theme) de **Mon site** affiche un lecteur pour chacun de ces deux types de blocs.

## Placer le lecteur

Pour placer un enregistrement entre deux blocs de texte, numérotez les trois fichiers dans l’ordre où vous voulez les voir. Voici comment présenter un entretien avec sa transcription.

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Introduction.md</span><span class="new">02 Entretien.mp3</span><span>03 Transcription.md</span></div>
  <div class="paper"><b>Mon entrée</b><span>Présentation de l’invitée</span><span class="wave">Entretien audio</span><span>Transcription</span></div>
  <figcaption>Le numéro 02 place le lecteur entre les deux blocs de texte.</figcaption>
</figure>

Pour un entretien filmé, remplacez l’enregistrement par `02 Entretien.mp4`. La transcription reste lisible sous le film. Pour afficher les paroles au fil de la vidéo, le thème doit [relier une piste de sous-titres au lecteur](/fr/developers/media-in-templates/#sous-titrer-une-video).

## Retrouver le fichier généré

Dans la console, cliquez sur **Générer**, puis sur **Ouvrir le dossier**. Avec les réglages par défaut, webette copie vos fichiers dans `_public/assets/audio` pour le son et `_public/assets/video` pour la vidéo.

Si le dossier `01 Mon entrée` se trouve dans `Ma collection`, voici où retrouver le fichier de l’entretien.

- Son seul → `_public/assets/audio/ma-collection/mon-entree/entretien.mp3`
- Film → `_public/assets/video/ma-collection/mon-entree/entretien.mp4`

Pour remplacer l’enregistrement, modifiez le fichier d’origine dans l’entrée. webette refait la copie à chaque génération.

> [!NOTE]
> Un site avec cet entretien en MP3 ou MP4 peut être publié normalement. Pour le partager en cartouche, il faut le format 2, qui exige aussi un plugin. Si votre site n’en utilise aucun, [partagez une archive ordinaire du projet](/fr/reference/cartridge-format/#partager-un-site-sans-plugin).

## Si le lecteur manque ou reste muet

Si vous ne voyez que les deux textes, vérifiez que le thème [affiche les blocs audio ou vidéo](/fr/developers/media-in-templates/#ajouter-les-controles-au-theme).

Si le lecteur apparaît mais reste muet, essayez le fichier seul dans le même navigateur pour vérifier que celui-ci peut le lire.

## Créer une affiche de vidéo

L’affiche est l’image que vous voyez avant de lancer une vidéo. Le [plugin Vidéo](/fr/features/plugins/#plugins-du-catalogue) peut extraire cette image du film pendant la génération. Le thème peut ensuite l’afficher dans le lecteur.

Le plugin utilise FFmpeg et ffprobe sur l’ordinateur qui génère le site. Par défaut, il choisit une image à une seconde du début, ou à mi-parcours pour un film de moins de deux secondes. L’affiche mesure au plus 720 pixels de large.

Vous créez un thème ? [Ajouter une affiche au lecteur](/fr/developers/media-in-templates/#ajouter-une-affiche-au-lecteur).
