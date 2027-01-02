# Réglages des médias

[`webette.config.ts`](/fr/reference/site-configuration/) · `images`, `audio` et `video` sont au même niveau que `site`.

| Bloc | `outputDir` par défaut | Extensions reconnues |
| --- | --- | --- |
| `image` | `assets/images` | `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.avif`, `.svg`, `.ico`, `.apng` |
| `audio` | `assets/audio` | `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a`, `.aac` |
| `video` | `assets/video` | `.mp4`, `.mov`, `.webm`, `.m4v`, `.mkv`, `.avi` |

Dans les [templates](/fr/developers/media-in-templates/), `route` donne l’adresse du fichier publié. `path` indique le chemin du fichier source.

## Images

Par défaut, webette copie l’original. Cette configuration active les variantes avec Sharp et conserve les autres valeurs par défaut.

```ts
"images": {
  "requiresImageEngine": true,
  "sizes": { "small": 480, "medium": 960, "large": 1440 },
  "format": "webp",
  "quality": 80,
  "fit": "cover",
  "outputDir": "assets/images",
  "reencodeDefault": false
},
```

| Clé | Effet |
| --- | --- |
| `sizes` | Une largeur en pixels ou un objet comme `{ width: 320, height: 240 }` par taille. Chaque dimension est limitée à 4 000 px. |
| `format` | `webp`, `jpeg`, `png` ou `avif` pour les images converties. |
| `quality` | De 1 à 100. Le résultat dépend de l’encodeur. |
| `fit` | `cover` recadre, `contain` complète le cadre, `fill` étire. `inside` et `outside` conservent les proportions et adaptent les dimensions. |
| `outputDir` | Dossier des images dans le site généré. |
| `reencodeDefault` | Avec `true`, la version `default` est aussi convertie, à sa taille d’origine. |

> [!WARNING]
> L’original peut rester accessible même si le thème affiche une image réduite. Retirez les métadonnées privées, notamment les coordonnées GPS, du fichier source avant de générer le site.

## Choisir une variante

| Dans `{{#each blocks}}` | Résultat |
| --- | --- |
| `{{image this variant="medium" alt=name}}` | Balise `<img>` avec les tailles disponibles dans `srcset` |
| `{{imageSrc this variant="small"}}` | Adresse de la petite image |
| `{{imageSrc this variant="default"}}` | Adresse de l’image pleine taille |

Ordre de sélection des [helpers](/fr/reference/template-helpers/#images-et-assets) — variante demandée, préférence du thème, adresse du bloc. Le navigateur choisit le fichier à télécharger selon `srcset` et `sizes`.

### Choisir une taille pour le thème

`images` détermine les fichiers à produire. `site.images.defaultVariant` fixe la préférence du thème.

```ts
"site": { "images": { "defaultVariant": "small" } },
"images": { "requiresImageEngine": true },
```

### Comprendre un résultat inattendu

`content.meta` donne la taille, le type et les dimensions connues. Dans `content.variants`, chaque variante indique `name`, `route` et les dimensions disponibles. `aliasOf` indique la variante réutilisée.

| `reason` | Cause |
| --- | --- |
| `source-too-small` | Image plus petite que la taille demandée |
| `dimensions-unknown` | Dimensions inconnues |
| `generation-failed` | Conversion impossible. Consultez le journal |
| `sharp-missing` | Sharp indisponible sur l’ordinateur qui génère le site |

Pour `sharp-missing`, vérifiez l’installation de l’application pour votre système et votre processeur. Dans le dépôt, relancez `bun install --frozen-lockfile` puis redémarrez l’aperçu.

## Audio

`audio.outputDir` reçoit les fichiers d’origine. Dans un [bloc audio](/fr/developers/media-in-templates/#ajouter-les-controles-au-theme), `{{content.meta.duration}}` affiche la durée en secondes. Les champs disponibles dépendent du fichier.

| Champ | Valeur |
| --- | --- |
| `content.meta.duration` | Durée en secondes |
| `content.meta.bitrate` | Débit en bits par seconde |
| `content.meta.sampleRate` | Fréquence d’échantillonnage en Hz |
| `content.meta.channels` | Nombre de canaux |
| `content.meta.size`, `content.meta.mime` | Taille en octets, type MIME |
| `content.meta.codec` | Codec audio |
| `content.meta.title`, `content.meta.artist`, `content.meta.album` | Titre, artiste, album |
| `content.meta.year`, `content.meta.genre` | Année, tableau des genres |

## Vidéo

`video.outputDir` reçoit les originaux. Le [plugin Vidéo](https://hub.webette.org/fr/plugins/video/) produit une affiche et, en option, une version MP4. Vérifiez la lecture du codec dans les navigateurs visés.

Dans une [cartouche de format 2](/fr/reference/cartridge-format/#choisir-le-format), les vidéos acceptées sont `.mp4` et `.webm`.
