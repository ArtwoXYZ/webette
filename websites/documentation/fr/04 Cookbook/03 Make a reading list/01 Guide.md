# Créer une liste de lecture

L’[index](/fr/features/navigation-and-indexes/#presenter-une-collection) d’une collection s’allonge à chaque nouvelle entrée. Une liste de lecture vous permet de sélectionner quelques liens, de les commenter et de les présenter dans l’ordre de votre choix.

## Choisir les liens

Dans **Mon site**, ouvrez `Ma collection/01 Mon entrée/01 Texte.md`. La ligne `## Mon intertitre` précède le paragraphe qui explique comment mettre du texte en gras.

Vous pouvez proposer un lien vers l’entrée entière, un autre vers ce paragraphe et un dernier vers la collection. Créez un dossier `Liste de lecture` à côté de `Ma collection`. Ajoutez-y un bloc de texte, `01 Liens.md`, et copiez ces trois lignes.

```md
- [Lire la première entrée](collection: Ma collection, entry: Mon entrée)
- [Mettre du texte en gras](collection: Ma collection, entry: Mon entrée#Mon intertitre)
- [Parcourir la collection](collection: Ma collection)
```

<figure class="example">
  <div class="files"><b>Liste de lecture</b><span>01 Liens.md</span></div>
  <div class="paper"><b>Liste de lecture</b><span class="sample-link">Lire la première entrée</span><span class="sample-link">Mettre du texte en gras</span><span class="sample-link">Parcourir la collection</span></div>
  <figcaption>Aperçu de la liste. Sur votre site, ces trois liens ouvrent l’entrée, son intertitre et l’index de la collection.</figcaption>
</figure>

Pour le deuxième lien, recopiez [l’intertitre du bloc](/fr/features/augmented-markdown/#viser-un-intertitre) après `#`. Si le texte de cet intertitre change, pensez à modifier aussi le lien.

## Guider le lecteur depuis l’accueil

Dans un bloc de texte du dossier `index` de l’accueil, ajoutez un lien vers votre liste.

```md
[Voir la liste de lecture](collection: root, entry: Liste de lecture)
```

`root` indique à webette que l’entrée `Liste de lecture` se trouve directement dans le dossier du site, en dehors des collections.

## Vérifier les destinations

Depuis l’accueil, ouvrez la liste de lecture. Son adresse se termine par `/liste-de-lecture/`. Le deuxième lien mène à `/ma-collection/mon-entree/#mon-intertitre`.

> [!NOTE]
> Si le bloc tient déjà en entier à l’écran, le navigateur n’a pas besoin de faire défiler la page. La fin de l’adresse indique quel intertitre le lien a visé.
