# Couverture d’une collection

## Afficher la première image

Dans le layout d’un index de collection ou d’une entrée de cette collection.

```hbs
{{#with (firstBlockOfType collection.assets "image")}}
  {{image this alt=name variant="medium"}}
{{/with}}
```

`firstBlockOfType` sélectionne la première image de `collection.assets`. Sans image, la condition `with` n’affiche rien. `alt=name` reprend le nom du bloc sans numéro ni extension.

## Préparer le dossier

| Dans une collection | Données du thème |
| --- | --- |
| `_assets/01 Couverture.webp` | Bloc image de `collection.assets` |
| `index/01 Introduction.md` | Bloc de `blocks` sur l’index |
| `01 Horaires/01 Texte.md` | Bloc d’une entrée de `entries` |

Le nom `_assets` est réservé. Ce dossier accepte les images, le son et la vidéo. Sur l’accueil, dans `{{#each collections}}`, remplacez `collection.assets` par `assets`.

[Variantes d’image](/fr/reference/media-settings/#choisir-une-variante) · [Assets du thème](/fr/themes/theme-assets/)
