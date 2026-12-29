Dans le dossier, la carte postale et le texte sont deux fichiers distincts. Sur la page, vous pouvez glisser la carte où vous voulez dans le texte.

![Carte postale japonaise des années 1960](block: 01 1960's Japanese Postcard.jpg, variant: medium)

## Déplacez la carte

Ouvrez `01 Playground/06 Placer une image/02 image.md`. Repérez la ligne qui commence par `![` juste après le premier paragraphe. Coupez cette ligne et collez-la tout en bas du fichier. Enregistrez. La carte se déplace avec la ligne.

## Ajoutez une légende

Remplacez la même ligne par celle-ci.

```md
![Carte postale japonaise](block: 01 1960's Japanese Postcard.jpg, variant: small, figure: true, caption: Une carte des années 1960)
```

Le texte entre crochets décrit l’image pour les personnes qui ne la voient pas. La légende s’affiche sous la carte. Remplacez `small` par `medium` pour demander une image plus grande.

[Les tailles d’image dans le manuel en anglais](https://tangled.org/artwo.xyz/webette/blob/dev/websites/documentation/03%20Reference/09%20Media%20settings/01%20Guide.md)
