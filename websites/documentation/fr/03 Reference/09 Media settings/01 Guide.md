# Réglages des médias

Dans `webette.config.ts`, `images`, `audio` et `video` sont au [même niveau que `site`](/fr/reference/site-configuration/#fichier-minimal). Dans un template, utilisez `route` pour un lien public. Le champ `path` indique où se trouve le fichier dans le dossier du site.

Pour afficher un média dans un thème, consultez [la boucle qui affiche les images](/fr/developers/media-in-templates/#afficher-une-image-une-seule-fois) ou [les lecteurs audio et vidéo](/fr/developers/media-in-templates/#ajouter-les-controles-au-theme).

## Images

Les extensions reconnues sont `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.avif`, `.svg`, `.ico` et `.apng`. Par défaut, webette copie le fichier d’origine dans `assets/images`.

Le [bloc](/fr/reference/glossary/#bloc) contient sa taille, son type et, si disponibles, ses dimensions dans `content.meta`.

Voici les valeurs par défaut, avec un seul changement. `requiresImageEngine: true` active la création de variantes avec Sharp.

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

## Choisir une variante

Pour l’image `02 Le salon jaune.webp`, vérifiez le tableau `content.variants` du [bloc image](/fr/reference/model-and-history/#blocs). Chaque élément indique `name`, `route` et les dimensions disponibles.

Dans la boucle sur les blocs, demandez la variante explicitement.

```hbs
{{#if (eq type "image")}}
  {{image this variant="medium" alt="Des fauteuils jaunes autour d’une table ronde"}}
{{/if}}
```

Le helper propose les autres largeurs dans `srcset`. Le navigateur choisit le fichier à télécharger.

Pour obtenir seulement l’adresse, utilisez [`imageSrc`](/fr/reference/template-helpers/#images-et-assets). Sans `variant` explicite, les deux helpers consultent `site.images.defaultVariant`, puis utilisent `default` si aucune préférence n’est définie.

### Choisir une taille pour le thème

Ces deux réglages ont des rôles différents. Le champ `images` à la racine de `webette.config.ts` produit les fichiers. Le champ `images` à l’intérieur de `site` donne la préférence du thème.

```ts
"site": {
  "title": "Mon site",
  "lang": "fr",
  "images": { "defaultVariant": "small" }
},
"images": { "requiresImageEngine": true },
```

Pour la [carte postale du salon jaune](/fr/features/images/) de 1 440 pixels de large, `{{imageSrc this}}` donne alors l’adresse de la variante `small` de 480 pixels. `{{imageSrc this variant="default"}}` redonne l’adresse de la version pleine taille. Si une variante demandée manque, le helper essaie la préférence du thème, puis l’adresse du bloc.

### Comprendre un résultat inattendu

Si plusieurs variantes ont la même adresse, regardez `aliasOf` et `reason`.

Une petite source (`source-too-small`), des dimensions inconnues (`dimensions-unknown`), l’absence de Sharp (`sharp-missing`) ou une conversion impossible (`generation-failed`) peuvent renvoyer à `default`.

Si vous lisez `sharp-missing`, le moteur n’a pas pu charger Sharp sur l’ordinateur qui génère le site.

- Dans l’application, les composants natifs de Sharp accompagnent normalement le téléchargement. Vérifiez que vous avez la version complète pour votre système et votre processeur. Si le message persiste, [joignez l’avertissement du journal](/fr/reference/logging/#signaler-un-probleme) à votre signalement.
- Avec la CLI du dépôt, relancez `bun install --frozen-lockfile` depuis `webette` sur l’ordinateur qui génère le site, puis redémarrez l’aperçu. Vérifiez `content.variants` avec une photo plus large que 960 pixels.

Pour insérer l’image entre deux paragraphes, suivez [Ajouter une image](/fr/features/images/#placer-l-image-dans-le-texte).

> [!WARNING]
> Même si le thème affiche une image réduite, l’original copié dans `assets/images` peut rester accessible. Vérifiez ses métadonnées, en particulier les coordonnées GPS. Si vous voulez les garder privées, utilisez une copie de la photo sans ces données avant la génération.

## Audio

`audio: { outputDir: "assets/audio" }` copie les originaux `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a` et `.aac` à cet emplacement par défaut.

`content.meta` donne la taille et le type. Selon le fichier, on obtient aussi la durée, le débit, la fréquence d’échantillonnage, les canaux, le codec, le titre, l’artiste, l’album, l’année et les genres.

## Vidéo

`video: { outputDir: "assets/video" }` copie les originaux `.mp4`, `.mov`, `.webm`, `.m4v`, `.mkv` et `.avi`. Pour obtenir une affiche ou une version MP4, [ajoutez le plugin Vidéo](/fr/features/audio-and-video/#creer-une-affiche-de-video).

**Avant publication**, essayez le lecteur sur vos appareils. Un format reconnu peut contenir un codec que le navigateur ne lit pas.

> [!NOTE]
> Pour une [cartouche](/fr/reference/cartridge-format/#choisir-le-format), choisissez dès le départ des fichiers que le ZIP accepte. Le format 2 accepte les vidéos `.mp4` et `.webm`. Une vidéo `.mov` ou `.mkv` peut fonctionner dans le dossier du site et empêcher l’insertion du ZIP.
