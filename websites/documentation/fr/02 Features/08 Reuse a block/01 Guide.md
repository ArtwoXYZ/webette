# Réutiliser un bloc sur une autre page

Vous avez déjà [une photo dans Mon entrée](/fr/features/images/#placer-la-photo-dans-le-texte) et [une deuxième entrée](/fr/cookbook/write-a-first-post/#creer-une-deuxieme-entree). Laissez l’original à son emplacement, `Ma collection/01 Mon entrée/02 Photo.jpg`.

Choisissez l’une des méthodes suivantes pour le montrer dans **Mon autre entrée**.

## Dans un texte

Insérez cette ligne entre deux paragraphes de `Ma collection/02 Mon autre entrée/01 Texte.md`.

```md
![Trois pots près de la fenêtre](collection: Ma collection, entry: Mon entrée, block: 02 Photo.jpg)
```

Pour proposer un lien vers l’image à la place, retirez `!` et remplacez la description par le texte du lien.

```md
[Voir la photo](collection: Ma collection, entry: Mon entrée, block: 02 Photo.jpg)
```

## Comme bloc indépendant

Pour placer la photo après le texte, créez `Ma collection/02 Mon autre entrée/03 reference.webt`. Écrivez sur une seule ligne la collection, l’[entrée](/fr/reference/glossary/#entree) et le nom complet du fichier d’origine.

```text
collection: Ma collection, entry: Mon entrée, block: 02 Photo.jpg
```

Le `03` du fichier de référence détermine sa place dans la seconde entrée. Le `02` dans le fichier désigne la photo d’origine. Pour emprunter un [bloc](/fr/reference/glossary/#bloc) à une entrée à la racine, utilisez `collection: root`.

## Vérifier les deux pages

Remplacez la photo d’origine par une autre en gardant son nom, puis relancez **Test**. Les deux pages doivent afficher la nouvelle image.

Si elle manque dans la version générée, vérifiez que la page source n’est pas [en brouillon](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon).

> [!TIP]
> Le manuel utilise cette technique. Le schéma [Comment webette lit vos dossiers](/fr/concept/start/#comment-webette-lit-vos-dossiers) est un bloc Markdown. La [première leçon de développement](/fr/developers/first-site/#comment-webette-lit-vos-dossiers) l’affiche à l’aide de `02 reference.webt`. Une modification du bloc met à jour les deux leçons.
