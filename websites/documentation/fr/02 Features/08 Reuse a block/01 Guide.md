# Réutiliser un bloc dans une autre entrée

Vous pouvez utiliser le même [bloc](/fr/reference/glossary/#bloc) dans plusieurs [entrées](/fr/reference/glossary/#entree). Si vous remplacez le fichier d’origine, toutes les pages qui utilisent ce bloc sont mises à jour ensemble.

Dans cet exemple, `Ma collection` contient deux entrées. [Ajoutez l’image de la console](/fr/features/images/) à la première. Vous allez aussi l’afficher dans la seconde.

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Texte.md</span><span class="new">02 Image.jpg</span></div>
  <div class="files"><b>02 Mon autre entrée</b><span>01 Texte.md</span></div>
  <figcaption>Ces deux dossiers appartiennent à Ma collection. Le fichier image reste dans Mon entrée. C’est dans Mon autre entrée qu’on indique où le trouver.</figcaption>
</figure>

Choisissez l’une des deux méthodes selon la place que l’image doit occuper.

## Dans un texte

Pour afficher l’image **entre deux paragraphes**, ajoutez cette ligne dans le bloc `01 Texte.md` de **Mon autre entrée**.

```md
![La console webette](collection: Ma collection, entry: Mon entrée, block: 02 Image.jpg)
```

Pour laisser le lecteur ouvrir l’image s’il le souhaite, retirez `!` et donnez un nom au lien.

```md
[Voir la console webette](collection: Ma collection, entry: Mon entrée, block: 02 Image.jpg)
```

## Comme bloc indépendant

Vous préférez pouvoir déplacer l’image sans modifier le texte ? Dans **Mon autre entrée**, créez `03 reference.webt` à côté de `01 Texte.md`. Inscrivez la provenance du [bloc](/fr/reference/glossary/#bloc) sur une seule ligne.

```reference
collection: Ma collection, entry: Mon entrée, block: 02 Image.jpg
```

Le `03` du nom `03 reference.webt` place l’image après le texte. Le `02` de `02 Image.jpg` fait partie du nom du fichier d’origine.

> [!NOTE]
> Si le bloc vient d’une entrée située directement dans le dossier du site, écrivez `collection: root` à la place du nom de la collection.

## Vérifier les deux pages

Dans l’aperçu, ouvrez d’abord la page de l’entrée d’origine, puis celle qui reprend l’image. Si l’image manque sur la seconde, vérifiez le nom complet du fichier, numéro et extension compris.

Si l’aperçu est correct mais que l’image disparaît à la génération, vérifiez que l’entrée d’origine n’est pas [en brouillon](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon).

## Reprendre un texte qui contient un lien

Pour reprendre le texte de **Mon entrée**, remplacez `02 Image.jpg` par `01 Texte.md` dans `03 reference.webt`.

Une [entrée non listée](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) reste une source possible. Si vous reprenez son texte dans une entrée publique, les visiteurs de cette page pourront le lire.

Sur la page de **Mon autre entrée**, une adresse courte comme `block: 02 Image.jpg` cherche l’image dans **Mon autre entrée**. Si les deux pages doivent afficher l’image d’origine, écrivez sa provenance complète **dans le texte d’origine**.

```md
![La console webette](collection: Ma collection, entry: Mon entrée, block: 02 Image.jpg)
```
