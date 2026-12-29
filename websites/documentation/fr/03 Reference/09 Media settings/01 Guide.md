# Réglages des médias

Placez ces réglages au premier niveau de `webette.config.ts`, à côté de `site` et de `templates`. Chaque `outputDir` indique un chemin relatif au dossier de sortie. Dans les modèles, utilisez l’adresse publique du média. Un chemin propre à votre ordinateur ne fonctionnera pas chez les lecteurs.

```ts
images: {
  requiresImageEngine: true,
  sizes: { small: 480, medium: 960, large: 1440 },
  format: "webp",
  quality: 80,
  fit: "cover",
  outputDir: "assets/images",
  reencodeDefault: false,
  defaultVariant: "medium",
},
audio: { outputDir: "assets/audio" },
video: { outputDir: "assets/video" },
```

## Images

Les blocs d’image acceptent `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.avif`, `.svg`, `.ico` et `.apng`. Par défaut, webette copie l’original. Le bloc contient son adresse publique `route`, son chemin d’origine `path` et un objet `content.meta` qui précise la taille du fichier, son type et ses dimensions quand elles sont disponibles.

Activez `requiresImageEngine` pour produire plusieurs versions avec Sharp. L’exemple reprend les largeurs habituelles. Vous pouvez aussi fixer les deux dimensions, par exemple `small: { width: 320, height: 240 }`. Chaque dimension peut aller jusqu’à 4 000 pixels.

- `format` accepte `jpeg`, `png`, `webp` ou `avif`. La valeur par défaut est `webp`.
- `fit` accepte `cover`, `contain`, `fill`, `inside` ou `outside`.
- `reencodeDefault` convertit la version par défaut sans la redimensionner. Laissez cette option désactivée pour conserver une copie du fichier source.
- `defaultVariant` indique la version à privilégier dans les [fonctions de mise en page](/fr/reference/template-helpers/). Le choix habituel est `default`. L’exemple demande `medium`.

Dans `content.variants`, chaque version possède un nom `name`, une adresse `route` et des dimensions. Une version peut s’appeler `jetee@small.webp`. Si le fichier est trop petit, si ses dimensions manquent ou si la conversion échoue, la version peut renvoyer à l’image par défaut. Consultez `aliasOf` et `reason` avant de compter les fichiers distincts.

## Son

Les blocs audio acceptent `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a` et `.aac`. L’original va par défaut dans `assets/audio`. L’objet `content.meta` contient la taille en octets et le type de média. Selon le fichier, on peut aussi y trouver la durée, le débit, la fréquence d’échantillonnage, le nombre de canaux, le codec, le titre, l’artiste, l’album, l’année et les genres.

## Vidéo

Les blocs vidéo acceptent `.mp4`, `.mov`, `.webm`, `.m4v`, `.mkv` et `.avi`. L’original va par défaut dans `assets/video`. L’[extension Vidéo](/fr/features/plugins/) permet d’ajouter une affiche ou une copie MP4.

## Avant la publication

Un navigateur peut ne lire qu’une partie de ces formats et codecs. Essayez le [son et la vidéo](/fr/features/audio-and-video/) sur les appareils de vos lecteurs. Les originaux peuvent contenir la position de l’appareil photo et d’autres informations personnelles. Vérifiez les métadonnées et retirez ce que vous souhaitez garder privé avant de mettre un fichier en ligne.
