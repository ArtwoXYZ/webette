# Créer une entrée hors collection

Une page de contact peut avoir sa place dans le menu, à côté de **Ma collection**.

Pour la créer, vous allez ajouter une **entrée hors collection** directement dans le dossier du site. Nous l’appellerons **Ma page** dans cet exemple.

Reprenez [le site du manuel](/fr/concept/start/#reprendre-demain). Si l’aperçu est arrêté, cliquez sur **Test**, puis sur **Site web**.

## Créer Ma page

1. Dans la console, cliquez sur **Dossier**. Dans `mon-site`, créez le dossier `Ma page` à côté de `Ma collection` et de `index`.
2. Dans un éditeur de texte brut, écrivez la phrase ci-dessous. Avec TextEdit, passez en mode texte avant d’écrire.
3. Enregistrez le fichier dans `Ma page` sous le nom `01 Texte.md`. Si l’éditeur propose un type de fichier, choisissez **Tous les fichiers**.

```md
Vous pouvez me joindre à bonjour@example.org.
```

> [!NOTE]
> `01 Texte.txt` fonctionne aussi. Par défaut, webette lit les fichiers `.txt` comme du [Markdown](/fr/features/augmented-markdown/#ecrire-du-texte).

Ouvrez **Ma page** depuis l’accueil.

Le dossier donne son titre à l’[entrée](/fr/reference/glossary/#entree). Le fichier fournit son premier **[bloc](/fr/reference/glossary/#bloc)**, celui qui contient votre adresse de contact. Dans le navigateur, l’adresse de la page se termine par `/ma-page/`.

## Enregistrer le bon fichier

Regardez le nom `01 Texte.md`. Le numéro `01` donne la position du bloc. `Texte` est son nom. La fin du nom, `.md`, est l’**extension** du fichier.

Certains éditeurs ajoutent `.txt` au nom que vous avez saisi. Si vous obtenez `01 Texte.md.txt`, le texte s’affiche quand même. Vous pouvez retirer le dernier `.txt` pour retrouver le nom utilisé dans ce manuel.

Pour vérifier le nom complet d’un fichier, faites un clic droit sur celui-ci et ouvrez **Propriétés** ou **Lire les informations**. C’est particulièrement utile pour les fichiers de réglage dont le nom doit se terminer par `.webt`.

## Lire un chemin

Le [chemin](/fr/reference/glossary/#chemin) `Ma page/01 Texte.md` indique où se trouve le bloc.

Partez du **[dossier du site](/fr/reference/glossary/#dossier-du-site)**, celui qui contient `webette.config.ts`. Ouvrez ensuite `Ma page`, puis `01 Texte.md`. Voici les fichiers qui nous intéressent dans `mon-site`.

```text
mon-site/
├── index/
│   └── 01 Accueil.md
├── Ma page/
│   └── 01 Texte.md
├── Ma collection/
│   └── 01 Mon entrée/
│       └── 01 Texte.md
├── _templates/
└── webette.config.ts
```

Les deux blocs appelés `01 Texte.md` appartiennent à deux entrées différentes. Modifier le bloc de **Ma page** laisse celui de **Mon entrée** intact.

## Ajouter un bloc ou une entrée ?

Dans `Ma page`, créez `02 Suite.md` et écrivez « Je réponds le mercredi. » Enregistrez. La phrase apparaît sous la première, à la même adresse. L’entrée **Ma page** contient maintenant deux blocs.

Pour afficher un autre texte à sa propre adresse, donnez-lui son propre dossier. C’est ce que vous allez faire dans `Ma collection` en [créant une deuxième entrée](/fr/cookbook/write-a-first-post/#creer-une-deuxieme-entree) à côté de `01 Mon entrée`.

> [!TIP]
> Pour écrire au-dessus de la liste des entrées, placez le bloc [dans `Ma collection/index`](/fr/features/navigation-and-indexes/#presenter-une-collection). Un bloc de texte placé directement dans `Ma collection` transformerait la collection en entrée.
