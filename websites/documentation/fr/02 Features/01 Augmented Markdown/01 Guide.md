# Écrire et faire des liens en Markdown

Ouvrez `Ma collection/01 Mon entrée/01 Texte.md` dans [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel).

Dans un fichier [Markdown](/fr/reference/glossary/#markdown), quelques signes suffisent pour marquer un titre, une liste ou un lien. Enregistrez puis regardez le résultat dans **Test → Site web**.

## Écrire du texte

Laissez une ligne vide entre deux paragraphes. Le thème affiche le nom du dossier comme titre principal. Utilisez `##` pour les parties de l’[entrée](/fr/reference/glossary/#entree), puis `###` pour les sous-parties.

```md
J’ai réservé un coin de la cuisine pour mes semis.

## Le matériel

- Un sachet de graines
- Un peu de terre
- **Trois pots**

Je garde le tout *près de la fenêtre*.
```

Les astérisques simples donnent de l’italique, les doubles du gras.

webette lit aussi les tableaux, notes de bas de page, cases à cocher et passages barrés. Pour déplacer une partie du texte, enregistrez-la dans `02 Suite.md` et changez son numéro.

> [!NOTE]
> Par défaut, webette lit aussi les blocs `.txt` en Markdown. Pour conserver leur texte brut, décochez **Lire les .txt en Markdown** dans [les réglages du site](/fr/reference/site-settings/#mise-en-page). Vérifiez que le thème affiche les blocs `text`.

Dans une cartouche, utilisez `.md` ou `.txt`. Un site ouvert directement depuis un dossier accepte aussi `.markdown` et `.mdown`.

## Lier deux pages

Dans `index/01 Accueil.md`, écrivez ces deux liens dans des paragraphes séparés. Le premier ouvre l’index de la collection. Le second mène directement à l’entrée.

```md
[Voir la collection](collection: Ma collection)

[Lire la première entrée](collection: Ma collection, entry: Mon entrée)
```

Utilisez les noms des dossiers sans numéro, même si vous avez changé leur [titre affiché](/fr/features/names-and-descriptions/#changer-le-titre). Entre deux entrées de la même collection, `[Lire la première](entry: Mon entrée)` suffit. Pour [une entrée à la racine](/fr/concept/everything-is-a-folder/#creer-ma-page), utilisez `[Me joindre](collection: root, entry: Ma page)`.

## Viser un intertitre

Pour mener directement au matériel, ajoutez le titre après `#` dans la destination du lien. Écrivez ce lien dans le texte d’accueil.

```md
[Voir le matériel](collection: Ma collection, entry: Mon entrée#Le matériel)
```

Cliquez dessus. L’adresse se termine par `/ma-collection/mon-entree/#le-materiel`. Dans la page elle-même, utilisez `[Le matériel](#le-materiel)`. Un deuxième titre identique reçoit le suffixe `-2`.

## Insérer une image

Si vous avez déposé `02 Photo.jpg` à côté du texte, utilisez son nom complet. Le point d’exclamation affiche l’image dans la page. Sans lui, un lien permet de l’ouvrir.

```md
![Trois pots près de la fenêtre](block: 02 Photo.jpg)
```

Vous pouvez aussi [écrire une légende](/fr/features/images/#ajouter-une-legende) et [réutiliser une photo d’une autre entrée](/fr/features/reuse-a-block/#dans-un-texte).

## Si le lien ne fonctionne pas

Consultez [le journal](/fr/reference/logging/#lire-la-derniere-operation). Vérifiez la collection, l’entrée et l’extension du fichier. Un lien peut fonctionner en aperçu puis casser si la destination est un brouillon.

Les exemples entre accents graves et dans les blocs de code restent littéraux. Le HTML brut peut être rendu dans la page. Vérifiez la provenance des textes que vous ajoutez.
