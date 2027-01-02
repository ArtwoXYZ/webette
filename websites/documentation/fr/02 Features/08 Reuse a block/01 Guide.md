# Réutiliser un bloc

Un bloc peut servir dans plusieurs entrées. Conservez un seul fichier d’origine. À la prochaine génération, ses modifications se répercuteront partout où il est utilisé.

## Dans un texte

Indiquez les dossiers d’origine avec `collection:` et `entry:`, puis le nom complet du fichier avec `block:`. Pour une image dans `Photos/Intérieurs/02 Le salon jaune.webp`, la forme avec `!` affiche l’image.

```md
![Des fauteuils jaunes autour d’une table ronde](collection: Photos, entry: Intérieurs, block: 02 Le salon jaune.webp)
```

La forme sans `!` crée un lien vers le fichier.

```md
[Voir la photo](collection: Photos, entry: Intérieurs, block: 02 Le salon jaune.webp)
```

## Comme bloc indépendant

Dans l’entrée qui reprend le bloc, créez un fichier `reference.webt`. Écrivez sur une ligne la provenance du bloc à reprendre.

```reference
collection: Photos, entry: Intérieurs, block: 02 Le salon jaune.webp
```

Vous pouvez le nommer `03 reference.webt` pour choisir sa position parmi les blocs. Pour une entrée hors collection, utilisez `collection: root`.

## Reprendre un texte qui contient un lien

Les liens courts d’un texte repris se résolvent dans l’entrée qui l’affiche. Pour conserver la destination d’origine, précisez aussi la collection et l’entrée dans le texte source.

## Bloc introuvable

Vérifiez le numéro et l’extension du fichier. Une entrée en brouillon manque à la génération. Une entrée non listée peut fournir un bloc à une page publique.
