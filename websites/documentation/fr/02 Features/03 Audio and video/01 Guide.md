# Ajouter du son ou une vidéo

Un enregistrement et une vidéo sont des [blocs](/fr/reference/glossary/#bloc). Pour les ajouter à une entrée, placez le fichier audio ou vidéo à côté des autres blocs. Votre thème doit prévoir un lecteur pour ce type de fichier.

## Placer le lecteur

Pour une interview, vous pouvez assembler une introduction, un enregistrement et sa transcription dans la même entrée.

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Introduction.md</span><span class="new">02 Entretien.mp3</span><span>03 Transcription.md</span></div>
  <div class="paper"><b>Mon entrée</b><span>Présentation de l’invitée</span><span class="wave">Entretien audio</span><span>Transcription</span></div>
  <figcaption>Le numéro 02 place le lecteur entre les deux blocs de texte.</figcaption>
</figure>

Pour un entretien filmé, remplacez l’enregistrement par `02 Entretien.mp4`. Prévoyez des sous-titres pour les dialogues.

## Si le lecteur manque ou reste muet

Si vous ne voyez que les deux textes, vérifiez que le thème [affiche les blocs audio ou vidéo](/fr/developers/media-in-templates/#ajouter-les-controles-au-theme).

Si le lecteur apparaît mais reste muet, essayez le fichier seul dans le même navigateur pour vérifier que celui-ci peut le lire.

## Créer une affiche de vidéo

L’affiche est l’image que vous voyez avant de lancer une vidéo. Le [plugin Vidéo](/fr/features/plugins/#plugins-du-catalogue) peut extraire cette image du film pendant la génération. Le thème peut ensuite l’afficher dans le lecteur.

[Options du plugin et logiciels nécessaires](https://tangled.org/artwo.xyz/webette/blob/main/plugins/video/README.md).
