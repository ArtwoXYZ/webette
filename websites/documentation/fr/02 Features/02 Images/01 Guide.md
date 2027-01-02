# Images et légendes

Placez le fichier dans le dossier de l’entrée ou de l’index. Il forme un **bloc image**. Son numéro détermine sa position parmi les autres blocs avec le [tri par nom](/fr/reference/names-and-addresses/#ordre-de-lecture).

## Placer l’image dans le texte

Dans un bloc Markdown, écrivez `![description](block: nom du fichier)` à l’endroit choisi. Reprenez le nom du fichier, numéro et extension compris. Les crochets contiennent le texte alternatif, destiné aux personnes qui ne voient pas l’image.

```md
![Des fauteuils jaunes autour d’une table ronde](block: 02 Le salon jaune.webp)
```

Sans `!`, vous obtenez un lien vers l’image. Pour [réutiliser une image d’une autre entrée](/fr/features/reuse-a-block/#dans-un-texte), ajoutez sa provenance avant `block:`.

## Ajouter une légende

`figure: true` regroupe l’image et sa légende. `caption:` fournit le texte visible.

```md
![Des fauteuils jaunes autour d’une table ronde](block: 02 Le salon jaune.webp, figure: true, caption: Carte postale de 1964.)
```

Une virgule suivie d’un nom d’option et de `:` commence une autre option. Utilisez `%2C` pour conserver cette virgule dans la légende.

## Choisir une taille

| Option | Résultat |
| --- | --- |
| `variant: default` | Image d’origine |
| `variant: small`, `medium` ou `large` | Variante demandée si elle a été [générée](/fr/reference/media-settings/#images) |
| `sizes:` | Place prévue pour l’image, transmise au navigateur |
| `loading: lazy` | Permet au navigateur de différer le chargement |

Une taille absente peut donner l’original. Même si vous affichez une petite variante, l’original peut être copié sur le site. Retirez les coordonnées GPS des photos avant publication si vous souhaitez les garder privées.

## Si l’image apparaît deux fois

Quand le thème affiche à la fois le texte et tous les blocs image, il peut répéter une image déjà insérée. Le [template des médias](/fr/developers/media-in-templates/#afficher-une-image-une-seule-fois) peut l’écarter avec `content.meta.renderedInline`.
