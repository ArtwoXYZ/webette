# Réutiliser un bloc

Pour placer une photo au milieu d’un paragraphe, utilisez un [lien Markdown vers une image](/fr/features/images/). Pour la glisser entre deux blocs d’une autre page, créez un fichier de référence.

## Reprenez un bloc existant

Dans l’entrée où vous souhaitez afficher la photo, créez un fichier `03 reference.webt`. Écrivez cette ligne dedans.

```text
collection: Lettres, entry: Au petit jour, block: 02 La jetée.jpg
```

Le numéro `03` indique où la photo doit apparaître. Modifiez le fichier d’origine et générez à nouveau le site pour actualiser les deux pages. Donnez à chaque fichier de référence un nom distinct des autres blocs de l’entrée.

## Créez un lien vers la même photo

Si vous préférez laisser le lecteur ouvrir l’image à part, utilisez un lien Markdown ordinaire.

```md
[Voir la photo](collection: Lettres, entry: Au petit jour, block: 02 La jetée.jpg)
```

Pour une page à la racine du site, indiquez `collection: root`. Si le bloc reste introuvable, vérifiez le chemin et l’extension du fichier. Assurez-vous aussi que l’original est bien dans une page publiée. Un brouillon disparaîtra de la version publique.
