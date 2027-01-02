# Texte et liens en Markdown

Le [Markdown](/fr/reference/glossary/#markdown) vous permet de mettre en forme le texte d’un [bloc](/fr/reference/glossary/#bloc) directement dans son fichier. Vous pouvez écrire des paragraphes, ajouter des intertitres, composer des listes et faire des liens vers les autres pages de votre site.

## Écrire du texte

Dans le dossier d’une entrée, ouvrez un fichier comme `01 Texte.md` avec un éditeur de texte. Laissez une ligne vide entre deux paragraphes. Pour écrire un intertitre, commencez la ligne par `##` et un espace.

```md
Voici ce que je peux écrire dans un seul bloc.

## Mon intertitre

- Du texte
- Du texte *en italique*
- Du texte **en gras**

Et un dernier paragraphe après la liste.
```

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Texte.md</span></div>
  <div class="paper"><b>Mon entrée</b><span>Voici ce que je peux écrire dans un seul bloc.</span><strong>Mon intertitre</strong><ul><li>Du texte</li><li>Du texte <em>en italique</em></li><li>Du texte <strong>en gras</strong></li></ul><span>Et un dernier paragraphe après la liste.</span></div>
  <figcaption>Le thème affiche le titre de l’entrée. L’intertitre, la liste et les deux paragraphes viennent tous du même bloc.</figcaption>
</figure>

Le tiret suivi d’un espace commence un élément de liste. Pour l’italique, placez un astérisque de chaque côté du texte. Pour le gras, mettez-en deux de chaque côté. Pour un titre de niveau inférieur à `##`, utilisez `###`.

> [!NOTE]
> Par défaut, les fichiers `.txt` acceptent les mêmes signes. Vous pouvez [désactiver leur lecture en Markdown](/fr/reference/site-settings/#mise-en-page) si votre thème prend en charge les blocs de texte brut.

## Ajouter un tableau ou une liste de tâches

Dans un tableau, les barres verticales séparent les colonnes. La ligne de tirets sépare les titres des données.

```md
| Fichier | Type de bloc |
| --- | --- |
| 01 Texte.md | Texte |
| 02 Le salon jaune.webp | Image |
```

Pour une liste de tâches, écrivez `[ ]` ou `[x]` après le tiret. Vous cochez les cases en modifiant le fichier. Entourez un mot de `~~` pour le barrer.

```md
- [x] Relire le texte
- [ ] Ajouter ~~deux images~~ une image
```

## Ajouter une note de bas de page

Placez `[^1]` à côté du passage à annoter. Écrivez la note sur une ligne à part dans le **même bloc**. Le lecteur pourra passer de l’un à l’autre.

```md
Je peux aussi ajouter des blocs à un index.[^1]

[^1]: La page d’accueil est l’index du site.
```

## Lier deux pages

Dans un bloc de texte, écrivez **le texte du lien** entre crochets et **sa destination** entre parenthèses. Pour un lien à l’intérieur du site, webette vous permet de donner les noms de vos dossiers. Voici deux liens que vous pouvez ajouter à l’accueil dans `index/01 Accueil.md`.

```md
[Voir la collection](collection: Ma collection)

[Lire l’entrée](collection: Ma collection, entry: Mon entrée)
```

Le premier lien ouvre l’index de **Ma collection**. Le deuxième ouvre la page de **Mon entrée**. webette retrouve le dossier `01 Mon entrée` avec ou sans son numéro. En écrivant `entry: Mon entrée`, vous pourrez changer le numéro sans retoucher le lien.

Si vous changez le [titre affiché](/fr/features/names-and-descriptions/#changer-le-titre) avec `name.webt`, gardez [le nom du dossier dans la destination](/fr/reference/names-and-addresses/#quel-nom-ecrire-dans-un-lien). Le texte entre crochets reste celui que vous écrivez.

- Pour relier deux entrées de la même collection, `[Lire la suite](entry: Mon autre entrée)` suffit si la deuxième entrée s’appelle `02 Mon autre entrée`.
- Pour l’entrée `Contact` placée directement dans le dossier du site, écrivez `[Me joindre](collection: root, entry: Contact)`.
- Pour un autre site, utilisez son adresse, par exemple `[webette](https://webette.org/fr/)`.

## Viser un intertitre

Pour envoyer le lecteur directement à `## Mon intertitre`, ajoutez `#Mon intertitre` à la suite du nom de l’entrée.

```md
[Aller à ce passage](collection: Ma collection, entry: Mon entrée#Mon intertitre)
```

Le navigateur ouvre la page de l’entrée, puis se place sur l’intertitre. La fin de l’adresse, `#mon-intertitre`, repère ce passage dans la page. C’est une **ancre**.

Dans la même page, le lien court `[Aller à ce passage](#mon-intertitre)` suffit.

Si **Mon intertitre** revient dans un deuxième bloc de texte de l’entrée, webette lui donne l’ancre `#mon-intertitre-2`. La numérotation suit l’ordre des titres, même d’un fichier à l’autre. En déplaçant les blocs, vous risquez donc de changer le passage visé. Pour un lien à partager, donnez à chaque passage un titre distinct.

Depuis une autre entrée, reprenez cette ancre complète pour viser le second intertitre.

```md
[Voir le second passage](collection: Ma collection, entry: Mon entrée#mon-intertitre-2)
```

## Insérer une image

Une image est un bloc de votre entrée. Pour l’afficher dans le texte, ajoutez `!` devant le lien et indiquez le fichier après `block:`. Ici, [la carte postale](/fr/features/images/) s’appelle `02 Le salon jaune.webp`. Elle se trouve à côté de `01 Texte.md`.

```md
![Des fauteuils jaunes autour d’une table ronde](block: 02 Le salon jaune.webp)
```

Les mots entre crochets décrivent l’image. Si vous retirez le `!`, ils deviennent un lien vers le fichier.

Le thème de **Mon site** reconnaît que l’image figure déjà dans le texte et évite de [l’afficher deux fois](/fr/features/images/#si-l-image-apparait-deux-fois).

## Si le lien ne fonctionne pas

- **La page ne s’ouvre pas.** Vérifiez le nom du dossier dans la destination. Si le lien fonctionne seulement dans l’aperçu, vérifiez si l’entrée est [en brouillon](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon).
- **La page s’ouvre au début.** Vérifiez que le texte après `#` correspond à l’intertitre. Sur une page courte, tout le passage peut déjà être visible.
- **Vous voyez les crochets et les parenthèses.** Un exemple entouré d’accents graves s’affiche tel quel. Écrivez le lien dans le texte courant. Le [journal](/fr/reference/logging/#lire-la-derniere-operation) peut aussi signaler une destination introuvable.
