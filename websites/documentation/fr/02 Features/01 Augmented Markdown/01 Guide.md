# Texte et liens en Markdown

Un fichier `.md` fournit un [bloc](/fr/reference/glossary/#bloc) de texte. Dans ce bloc, vous pouvez écrire plusieurs paragraphes, des intertitres, des listes et des liens. Le [Markdown](/fr/reference/glossary/#markdown) indique à webette comment les afficher.

## Écrire du texte

Prenons un fichier `01 Texte.md`. On laisse une ligne vide entre deux paragraphes. Pour commencer un intertitre, tapez `##` suivi d’un espace.

```md
J’ai réservé un coin de la cuisine pour mes semis.

## Mon intertitre

- Un sachet de graines
- Un peu de terre
- **Trois pots**

Je garde le tout *près de la fenêtre*.
```

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Texte.md</span></div>
  <div class="paper"><b>Mon entrée</b><span>J’ai réservé un coin de la cuisine pour mes semis.</span><strong>Mon intertitre</strong><ul><li>Un sachet de graines</li><li>Un peu de terre</li><li><strong>Trois pots</strong></li></ul><span>Je garde le tout <em>près de la fenêtre</em>.</span></div>
  <figcaption>Le thème affiche le titre de l’entrée. L’intertitre, la liste et les deux paragraphes viennent tous du même bloc.</figcaption>
</figure>

Le tiret commence une ligne de liste. Une paire d’astérisques marque l’italique et deux paires, le gras. Pour un niveau de titre supplémentaire, utilisez `###`.

> [!NOTE]
> Par défaut, les fichiers `.txt` acceptent les mêmes signes. Vous pouvez [désactiver leur lecture en Markdown](/fr/reference/site-settings/#mise-en-page) si votre thème prend en charge les blocs de texte brut.

## Ajouter un tableau ou une liste de tâches

Dans un tableau, les barres verticales séparent les colonnes. La ligne de tirets sépare les titres des données.

```md
| Semis | Nombre de pots |
| --- | --- |
| Basilic | 2 |
| Menthe | 1 |
```

Pour une liste de tâches, écrivez `[ ]` ou `[x]` après le tiret. Vous cochez les cases en modifiant le fichier. Entourez un mot de `~~` pour le barrer.

```md
- [x] Remplir les pots
- [ ] Semer le ~~persil~~ basilic
```

## Ajouter une note de bas de page

Placez `[^1]` à côté du passage à annoter. Écrivez la note sur une ligne à part dans le **même bloc**. Le lecteur pourra passer de l’un à l’autre.

```md
La menthe a levé en premier.[^1]

[^1]: Les deux pots de basilic étaient à l’ombre.
```

## Lier deux pages

Pour ouvrir une page à partir d’un bloc de texte, indiquez **le texte du lien** entre crochets et **où le lien mène** entre parenthèses.

```md
[Voir la collection](collection: Ma collection)

[Lire l’entrée](collection: Ma collection, entry: Mon entrée)
```

Dans cet exemple, le dossier `Ma collection` contient `01 Mon entrée`. webette retrouve cette entrée avec `entry: 01 Mon entrée` ou `entry: Mon entrée`. La seconde forme permet de changer le numéro sans retoucher le lien.

Si vous changez le [titre affiché](/fr/features/names-and-descriptions/#changer-le-titre) avec `name.webt`, gardez [le nom du dossier dans la destination](/fr/reference/names-and-addresses/#quel-nom-ecrire-dans-un-lien). Le texte entre crochets reste celui que vous écrivez.

- Pour une autre entrée de la même collection, `[Lire la suite](entry: Mon autre entrée)` suffit.
- Pour une entrée qui se trouve directement dans le dossier du site, écrivez `[Me joindre](collection: root, entry: Ma page)`.
- Pour un site extérieur, utilisez son adresse, par exemple `[webette](https://webette.org/)`.

## Viser un intertitre

Vous voulez ouvrir **Mon entrée** à la ligne `## Mon intertitre` du bloc montré plus haut. Dans le texte qui contient le lien, ajoutez `#Mon intertitre` à la suite du nom de l’entrée.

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

Pour afficher un autre bloc dans le texte, utilisez `block:`. Ici, `02 Photo.jpg` se trouve à côté de `01 Texte.md`.

```md
![Trois pots près de la fenêtre](block: 02 Photo.jpg)
```

Le `!` demande d’afficher la photo. Les mots entre crochets la décrivent. Si vous retirez le `!`, ils deviennent un lien vers la photo.

La photo reste un bloc de l’entrée. Le thème de **Mon site** reconnaît qu’elle figure déjà dans le texte et ne la répète pas [en fin de page](/fr/features/images/#si-la-photo-apparait-deux-fois).

## Si le lien ne fonctionne pas

- **La page ne s’ouvre pas.** Vérifiez le nom du dossier dans la destination. Si le lien fonctionne seulement dans l’aperçu, vérifiez si l’entrée est [en brouillon](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon).
- **La page s’ouvre au début.** Vérifiez que le texte après `#` correspond à l’intertitre. Sur une page courte, tout le passage peut déjà être visible.
- **Vous voyez les crochets et les parenthèses.** Un exemple entouré d’accents graves s’affiche tel quel. Écrivez le lien dans le texte courant. Le [journal](/fr/reference/logging/#lire-la-derniere-operation) peut aussi signaler une destination introuvable.
