# Réglages des médias

Dans `webette.config.ts`, `images`, `audio` et `video` sont au [même niveau que `site`](/fr/reference/site-configuration/#fichier-minimal). Dans un template, utilisez `route` pour un lien public. Le champ `path` désigne le fichier sur l’ordinateur du build.

Pour afficher un média dans un thème, consultez [la boucle qui rend les images](/fr/developers/media-in-templates/#afficher-une-photo-une-seule-fois) ou [les lecteurs audio et vidéo](/fr/developers/media-in-templates/#ajouter-les-controles-au-theme).

## Images

Les extensions reconnues sont `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.avif`, `.svg`, `.ico` et `.apng`. Par défaut webette copie la source dans `assets/images`.

Le [bloc](/fr/reference/glossary/#bloc) contient sa taille, son type et, si disponibles, ses dimensions dans `content.meta`.

Voici les valeurs par défaut, avec un seul changement. `requiresImageEngine: true` active la création de variantes avec Sharp.

```ts
images: {
  requiresImageEngine: true,
  sizes: { small: 480, medium: 960, large: 1440 },
  format: "webp",
  quality: 80,
  fit: "cover",
  outputDir: "assets/images",
  reencodeDefault: false,
},
```

| Clé | Effet |
| --- | --- |
| `sizes` | Une largeur en pixels ou un objet comme `{ width: 320, height: 240 }` par taille. Chaque dimension est limitée à 4 000 px. |
| `format` | `webp`, `jpeg`, `png` ou `avif` pour les images converties. |
| `quality` | De 1 à 100. Le résultat dépend de l’encodeur. |
| `fit` | `cover` recadre, `contain` complète le cadre, `fill` étire. `inside` et `outside` conservent les proportions et adaptent les dimensions. |
| `outputDir` | Dossier des images dans le résultat du build. |
| `reencodeDefault` | Avec `true`, la version `default` est aussi convertie, à sa taille d’origine. |

## Choisir une variante

Pour la photo `02 Photo.jpg`, vérifiez le tableau `content.variants` du [bloc image](/fr/reference/model-and-history/#blocs). Chaque élément indique `name`, `route` et les dimensions disponibles.

Dans la boucle sur les blocs, demandez la variante explicitement.

```hbs
{{#if (eq type "image")}}
  {{image this variant="medium" alt="Trois pots près de la fenêtre"}}
{{/if}}
```

Le helper propose les autres largeurs dans `srcset`. Le navigateur choisit le fichier à télécharger.

Pour obtenir seulement l’adresse de la variante, utilisez [`imageSrc`](/fr/reference/template-helpers/#images-et-assets). Définir `images.defaultVariant` dans la configuration ne suffit pas à changer le `src` de ces helpers.

Si plusieurs variantes ont la même adresse, regardez `aliasOf` et `reason`.

Une petite source (`source-too-small`), des dimensions inconnues (`dimensions-unknown`), l’absence de Sharp (`sharp-missing`) ou une conversion impossible (`generation-failed`) peuvent renvoyer à `default`.

Pour placer la photo dans le texte, suivez [Ajouter une photo](/fr/features/images/#placer-la-photo-dans-le-texte).

## Audio

`audio: { outputDir: "assets/audio" }` copie les originaux `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a` et `.aac` à cet emplacement par défaut.

`content.meta` donne la taille et le type. Selon le fichier, on obtient aussi la durée, le débit, la fréquence d’échantillonnage, les canaux, le codec, le titre, l’artiste, l’album, l’année et les genres.

## Vidéo

`video: { outputDir: "assets/video" }` copie les originaux `.mp4`, `.mov`, `.webm`, `.m4v`, `.mkv` et `.avi`. Pour obtenir une affiche ou une version MP4, [ajoutez le plugin Vidéo](/fr/features/audio-and-video/#creer-une-affiche-de-video).

**Avant publication**, essayez le lecteur sur vos appareils. Un format reconnu peut contenir un codec que le navigateur ne lit pas.

Vérifiez aussi les métadonnées des originaux copiés, notamment la position GPS des photos.
