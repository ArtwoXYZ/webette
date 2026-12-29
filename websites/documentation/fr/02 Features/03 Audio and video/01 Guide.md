# Son et vidéo

Enregistrez le fichier audio ou vidéo à côté du texte de l’entrée. Ajoutez un numéro au début de son nom pour le placer entre deux blocs. webette copie l’original dans le dossier de sortie et attribue une adresse publique au média.

## Ajoutez les commandes de lecture

Le navigateur propose ses propres commandes de lecture, de pause et de volume. Dans le modèle d’une entrée, parcourez les blocs de la page.

```hbs
{{#each blocks}}
  {{#if (eq type "audio")}}
    <audio controls preload="metadata" src="{{route}}" aria-label="{{name}}"></audio>
  {{else if (eq type "video")}}
    <video controls preload="metadata" src="{{route}}" aria-label="{{name}}"></video>
  {{/if}}
{{/each}}
```

Prévoyez une transcription dans un bloc de texte et des sous-titres pour les dialogues. Essayez le fichier dans les navigateurs de vos lecteurs. Un navigateur peut reconnaître le format d’une vidéo sans savoir décoder son contenu.

## Retrouvez les informations du fichier

Quand elles existent, les métadonnées audio indiquent la durée, le titre, l’artiste et l’album. webette copie aussi les fichiers sans ces indications.

L’[extension Vidéo](/fr/features/plugins/) peut extraire une image, lire les dimensions et la durée du film et produire une copie MP4. Elle utilise FFmpeg et ffprobe, à installer sur l’ordinateur qui génère le site. Vous conservez le fichier d’origine.

Les [réglages des médias](/fr/reference/media-settings/) précisent les extensions reconnues et les dossiers de destination.
