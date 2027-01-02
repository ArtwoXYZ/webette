# Audio et vidéo

Un fichier audio ou vidéo dans une entrée ou un index forme un bloc. L’affichage du lecteur dépend du [thème](/fr/developers/media-in-templates/#ajouter-les-controles-au-theme).

## Placer le lecteur

Pour placer le lecteur entre deux textes, séparez-les en deux blocs. Avec le tri par nom, `01 Introduction.md`, `02 Entretien.mp3` et `03 Transcription.md` s’affichent dans cet ordre.

| Bloc | Extensions reconnues |
| --- | --- |
| Audio | `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a`, `.aac` |
| Vidéo | `.mp4`, `.mov`, `.webm`, `.m4v`, `.mkv`, `.avi` |

## Retrouver le fichier généré

Par défaut, webette copie le son dans `_public/assets/audio/` et la vidéo dans `_public/assets/video/`. Les [réglages des médias](/fr/reference/media-settings/) déterminent les dossiers de sortie. Le [format des cartouches](/fr/reference/cartridge-format/#choisir-le-format) limite les extensions acceptées dans un ZIP.

## Si le lecteur manque ou reste muet

- **Pas de lecteur**. Vérifiez le type de bloc pris en charge par le thème et le nom du fichier dans `ignore.webt`.
- **Lecture impossible**. Ouvrez le fichier seul dans le navigateur. Le format ou le codec peut être incompatible.

## Créer une affiche de vidéo

Le [plugin Vidéo](https://hub.webette.org/fr/plugins/video/) utilise FFmpeg et ffprobe pour extraire l’image visible avant la lecture. Par défaut, il prend une image à une seconde du début ou au milieu d’un film de moins de deux secondes. Largeur maximale par défaut de 720 pixels.

Le thème relie [l’affiche](/fr/developers/media-in-templates/#ajouter-une-affiche-au-lecteur) et les [sous-titres](/fr/developers/media-in-templates/#sous-titrer-une-video) au lecteur.
