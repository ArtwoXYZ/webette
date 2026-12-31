# Réutiliser un bloc sur une autre page

Vous avez déjà [une photo dans Mon article](/fr/features/images/#placer-la-photo-dans-le-texte) et [un deuxième article](/fr/cookbook/write-a-first-post/#creer-un-deuxieme-article). Laissez l’original à son emplacement, `Articles/01 Mon article/02 Photo.jpg`. Choisissez l’une des méthodes suivantes pour le montrer dans **Mon autre article**.

## Dans un texte

Insérez cette ligne entre deux paragraphes de `Articles/02 Mon autre article/01 Texte.md`.

```md
![Trois pots près de la fenêtre](collection: Articles, entry: Mon article, block: 02 Photo.jpg)
```

Pour proposer un lien vers l’image à la place, retirez `!` et remplacez la description par le texte du lien.

```md
[Voir la photo](collection: Articles, entry: Mon article, block: 02 Photo.jpg)
```

## Comme bloc indépendant

Pour placer la photo après le texte, créez `Articles/02 Mon autre article/03 reference.webt`. Écrivez sur une seule ligne la collection, l’entrée et le nom complet du fichier d’origine.

```text
collection: Articles, entry: Mon article, block: 02 Photo.jpg
```

Le `03` du fichier de référence détermine sa place dans la seconde page. Le `02` dans le fichier désigne la photo d’origine. Pour emprunter un bloc à une page à la racine, utilisez `collection: root`.

## Vérifier les deux pages

Remplacez la photo d’origine par une autre en gardant son nom, puis relancez **Test**. Les deux pages doivent afficher la nouvelle image. Si elle manque dans la version générée, vérifiez que la page source n’est pas [en brouillon](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon).
