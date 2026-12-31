# Ajouter une entrée à une collection

Sur l’accueil, **Ma page** et **Ma collection** sont côte à côte. Cette fois, la nouvelle [entrée](/fr/reference/glossary/#entree) doit rejoindre **Mon entrée** dans la liste de la collection.

## Créer une deuxième entrée

Dans `Ma collection`, créez le dossier `02 Mon autre entrée`. Il doit se trouver à côté de `01 Mon entrée`.

<figure class="example">
  <div class="files"><b>Ma collection</b><span class="folder">01 Mon entrée</span><span class="folder new">02 Mon autre entrée</span></div>
  <div class="files"><b>02 Mon autre entrée</b><span class="new">01 Texte.md</span></div>
  <figcaption>Le numéro du dossier place l’entrée en deuxième position. À l’intérieur, son premier bloc commence à 01.</figcaption>
</figure>

Ajoutez le fichier `01 Texte.md` dans **cette nouvelle entrée** et écrivez ce texte.

```md
J’ai commencé un potager sur le balcon.

## Les premières feuilles

Trois graines ont germé dans une **boîte à œufs**.
```

Dans l’aperçu, cliquez sur **Ma collection**, puis **Mon autre entrée**.

Le titre **Mon autre entrée** vient du dossier. Les deux paragraphes et l’intertitre **Les premières feuilles** forment un seul bloc. Ils viennent tous du même fichier. En [Markdown](/fr/features/augmented-markdown/#ecrire-du-texte), `##` introduit un intertitre et `**` de chaque côté d’un mot le met en gras.

## Ajouter un résumé

Revenez à **Ma collection**. La liste montre les deux titres. Vous allez y ajouter un résumé sous le second, pour qu’on puisse savoir de quoi parle l’entrée avant de l’ouvrir.

Dans `02 Mon autre entrée`, à côté de `01 Texte.md`, créez un fichier appelé `description.webt`. Écrivez-y cette phrase.

```text
Des nouvelles de mes semis.
```

![L’index de Ma collection affiche deux liens. Le résumé « Des nouvelles de mes semis. » apparaît sous le deuxième.](block: 02 Articles.png)

La description donne une information sur l’entrée. Le [thème](/fr/reference/glossary/#theme) de ce site l’affiche dans la liste. Si vous ouvrez l’entrée, son texte est resté intact.

> [!CHECK]
> Si le résumé apparaît à la fin de l’entrée, regardez le nom du fichier. webette lit `description.webt.txt` comme un bloc de texte. Retirez le dernier `.txt` pour obtenir `description.webt`.

## Changer l’ordre

Dans le nom du dossier `02 Mon autre entrée`, remplacez `02` par `00`. Regardez la liste dans l’aperçu.

<figure class="example sequence">
  <div class="files"><b>Ma collection</b><span class="folder new">00 Mon autre entrée</span><span class="folder">01 Mon entrée</span></div>
  <div class="paper"><b>Ma collection</b><span class="sample-link">Mon autre entrée</span><small>Des nouvelles de mes semis.</small><span class="sample-link">Mon entrée</span></div>
  <figcaption>Le lien et son résumé passent ensemble en tête de liste. L’adresse de l’entrée reste la même.</figcaption>
</figure>

Rendez au dossier son nom `02 Mon autre entrée`. Vous retrouvez l’ordre du départ.
