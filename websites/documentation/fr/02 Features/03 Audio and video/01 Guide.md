# Ajouter du son ou une vidéo

Dans [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), ouvrez `Ma collection/01 Mon entrée`. Déposez-y un enregistrement MP3 ou une vidéo MP4. Le thème du manuel sait déjà les lire.

## Placer le lecteur

Pour alterner une présentation, le lecteur et une transcription, numérotez les trois fichiers dans cet ordre. Pour une vidéo, remplacez `02 Mon enregistrement.mp3` par `02 Ma video.mp4`.

```text
01 Texte.md
02 Mon enregistrement.mp3
03 Transcription.md
```

Dans **Test → Site web → Ma collection → Mon entrée**, démarrez la lecture puis avancez au milieu du fichier.

Gardez une transcription pour les paroles et prévoyez des sous-titres pour les dialogues. Testez le média dans les navigateurs de vos lecteurs.

## Ajouter les contrôles au thème

Si votre propre [layout](/fr/reference/glossary/#layout) n’affiche aucun lecteur, repérez sa boucle sur `blocks`. Voici une boucle complète limitée aux médias. Si vous avez déjà la [boucle du cours](/fr/developers/templates/#creer-un-partial), gardez-la telle quelle.

```hbs
{{#each blocks}}
  {{#if (eq type "audio")}}
    <audio controls preload="metadata" src="{{route}}" aria-label="{{name}}"></audio>
  {{else if (eq type "video")}}
    <video controls preload="metadata" src="{{route}}" aria-label="{{name}}"></video>
  {{/if}}
{{/each}}
```

Le champ `route` donne l’adresse de la copie publique.

[Les réglages audio](/fr/reference/media-settings/#audio) et [vidéo](/fr/reference/media-settings/#video) précisent où la retrouver. Si le lecteur est visible mais ne démarre pas, ouvrez ce fichier dans le navigateur pour vérifier qu’il peut le décoder.

## Créer une affiche de vidéo

Le [plugin Vidéo](/fr/features/plugins/#plugins-du-catalogue) peut extraire une affiche, mesurer la durée et les dimensions et créer une version MP4. Il utilise FFmpeg et ffprobe sur l’ordinateur du build. [Voir les options du plugin](https://tangled.org/artwo.xyz/webette/blob/main/plugins/video/README.md).
