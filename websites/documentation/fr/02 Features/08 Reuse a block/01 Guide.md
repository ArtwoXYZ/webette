# Réutiliser un bloc dans une autre entrée

Une photo peut apparaître dans deux [entrées](/fr/reference/glossary/#entree) sans qu’on ait à la copier. Si vous la remplacez, les deux pages changent ensemble.

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Texte.md</span><span class="new">02 Photo.jpg</span></div>
  <div class="files"><b>02 Mon autre entrée</b><span>01 Texte.md</span></div>
  <figcaption>Ces deux dossiers appartiennent à Ma collection. La photo reste dans Mon entrée. C’est dans Mon autre entrée qu’on indique où la trouver.</figcaption>
</figure>

Choisissez l’une des deux méthodes selon la place que la photo doit occuper.

## Dans un texte

Pour afficher la photo **entre deux paragraphes**, ajoutez cette ligne dans le bloc `01 Texte.md` de **Mon autre entrée**.

```md
![Trois pots près de la fenêtre](collection: Ma collection, entry: Mon entrée, block: 02 Photo.jpg)
```

Pour laisser le lecteur ouvrir la photo s’il le souhaite, retirez `!` et donnez un nom au lien.

```md
[Voir la photo](collection: Ma collection, entry: Mon entrée, block: 02 Photo.jpg)
```

## Comme bloc indépendant

Vous préférez pouvoir déplacer la photo sans modifier le texte ? Dans **Mon autre entrée**, créez `03 reference.webt` à côté de `01 Texte.md`. Inscrivez la provenance du [bloc](/fr/reference/glossary/#bloc) sur une seule ligne.

```reference
collection: Ma collection, entry: Mon entrée, block: 02 Photo.jpg
```

Le `03` du nom `03 reference.webt` place la photo après le texte. Le `02` de `02 Photo.jpg` fait partie du nom du fichier d’origine.

> [!NOTE]
> Si le bloc vient d’une entrée située à la racine du site, écrivez `collection: root` à la place du nom de la collection.

## Vérifier les deux pages

Dans l’aperçu, ouvrez d’abord la page de l’entrée d’origine, puis celle qui reprend la photo. Si la photo manque sur la seconde, vérifiez le nom complet du fichier, numéro et extension compris.

Si l’aperçu est correct mais que la photo disparaît à la génération, vérifiez que l’entrée d’origine n’est pas [en brouillon](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon).

## Reprendre un texte qui contient un lien

Pour reprendre le texte de **Mon entrée**, remplacez `02 Photo.jpg` par `01 Texte.md` dans `03 reference.webt`.

Une [entrée non listée](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) reste une source possible. Si vous reprenez son texte dans une entrée publique, les visiteurs de cette page pourront le lire.

Sur la page de **Mon autre entrée**, une adresse courte comme `block: 02 Photo.jpg` cherche la photo dans **Mon autre entrée**. Si les deux pages doivent garder la photo d’origine, écrivez sa provenance complète **dans le texte d’origine**.

```md
![Trois pots près de la fenêtre](collection: Ma collection, entry: Mon entrée, block: 02 Photo.jpg)
```
