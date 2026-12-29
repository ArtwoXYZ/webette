# Le Markdown de webette

Enregistrez votre texte dans `01 Récit.md`, à l’intérieur d’une entrée. Chaque fichier Markdown forme un bloc. Pour déplacer une partie du texte sans faire de copier-coller, placez-la dans un second fichier et changez son numéro.

## Mettez le texte en forme

```md
## Sur la jetée

Nous avons vu rentrer le **premier** bateau.

- Une longue corde
- Un manteau bleu
- Trois mouettes
```

webette reconnaît les titres, le gras, l’italique, les liens et les listes. Vous pouvez aussi ajouter des tableaux, des notes de bas de page, des cases à cocher et du texte barré. Les extensions `.markdown` et `.mdown` conviennent également. Si votre modèle affiche déjà le titre de la page, commencez les sections par `##`.

Par défaut, webette interprète aussi le contenu des fichiers `.txt` comme du Markdown. Pour conserver le texte brut, décochez **Lire les .txt en Markdown** dans les réglages Markdown et vérifiez que le modèle affiche les blocs de texte.

## Créez un lien vers une autre page

Les exemples suivants supposent que la collection `Lettres` contient la page `Au petit jour` et que le site possède une page `À propos` à la racine.

```md
[Toutes les lettres](collection: Lettres)
[Au petit jour](entry: Au petit jour)
[La jetée](collection: Lettres, entry: Au petit jour#Sur la jetée)
[Qui suis-je ?](collection: root, entry: À propos)
```

Pour une autre entrée de la même collection, son nom suffit. Précisez la collection pour changer de rubrique. Le lien vers un titre utilise des minuscules et des tirets. Si deux titres sont identiques, ils reçoivent chacun leur adresse, par exemple `#notes` et `#notes-2`.

## Insérez une photo

```md
![La rambarde bleue de la jetée](block: 02 La jetée.jpg, variant: medium)
```

Écrivez le nom complet du fichier situé dans l’entrée. Entre les crochets, décrivez ce que montre l’image. Pour prendre une photo sur une autre page, précisez `collection` et `entry` avant `block`. La page [Images](/fr/features/images/) explique comment choisir une taille ou ajouter une légende.

## Si un lien ne fonctionne plus

Ouvrez **Réglages → Journal** et repérez les liens sans destination. Vérifiez le nom du dossier ou du fichier, y compris l’extension d’un bloc. Une entrée renommée ou un brouillon absent de la version publique peut suffire à casser le lien.

Dans un extrait de code, webette conserve ces exemples tels quels. Vérifiez la provenance des textes Markdown et du HTML que vous ajoutez à votre site.
