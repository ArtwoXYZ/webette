# Créer une liste de lecture

L’[index](/fr/features/navigation-and-indexes/#presenter-une-collection) d’une collection s’allonge à chaque nouvelle entrée. Une liste de lecture vous permet de sélectionner quelques liens, de les commenter et de les présenter dans l’ordre de votre choix.

## Choisir les liens

Prenons une collection nommée `Ma collection`. Elle contient le dossier `01 Mon entrée`. Dans l’un des blocs de texte de cette entrée, la ligne `## Mon intertitre` marque le début d’une section.

Vous pouvez déjà pointer vers trois endroits différents. Créez une entrée `Liste de lecture` à côté de `Ma collection` et ajoutez-y le bloc `01 Liens.md`.

```md
- [Lire la première entrée](collection: Ma collection, entry: Mon entrée)
- [Aller à la deuxième partie](collection: Ma collection, entry: Mon entrée#Mon intertitre)
- [Parcourir la collection](collection: Ma collection)
```

<figure class="example">
  <div class="files"><b>Liste de lecture</b><span>01 Liens.md</span></div>
  <div class="paper"><b>Liste de lecture</b><span class="sample-link">Lire la première entrée</span><span class="sample-link">Aller à la deuxième partie</span><span class="sample-link">Parcourir la collection</span></div>
  <figcaption>Une entrée, un passage de cette entrée et l’index de la collection. Le texte entre crochets donne son intitulé à chaque lien.</figcaption>
</figure>

Pour le deuxième lien, recopiez [l’intertitre du bloc](/fr/features/augmented-markdown/#viser-un-intertitre) après `#`. Si le texte de cet intertitre change, pensez à modifier aussi le lien.

## Guider le lecteur depuis l’accueil

Dans un bloc de texte du dossier `index` de l’accueil, ajoutez un lien vers votre liste.

```md
Vous arrivez ici pour la première fois ? [Voici par où commencer](collection: root, entry: Liste de lecture).
```

`root` indique à webette que l’entrée `Liste de lecture` se trouve à la racine du site, en dehors des collections.

## Vérifier les destinations

Depuis l’accueil, ouvrez la liste de lecture. Son adresse se termine par `/liste-de-lecture/`. Le deuxième lien mène à `/ma-collection/mon-entree/#mon-intertitre`.

> [!NOTE]
> Si le bloc tient déjà en entier à l’écran, le navigateur n’a pas besoin de faire défiler la page. La fin de l’adresse indique quel intertitre le lien a visé.
