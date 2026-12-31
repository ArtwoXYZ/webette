# Organiser le menu et les index

Ouvrez [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel). Dans le **menu** de l’accueil, cliquez sur **Ma collection**. Son **[index](/fr/reference/glossary/#index)** liste les [entrées](/fr/reference/glossary/#entree) de la collection. Ajoutez une entrée et son lien apparaîtra dans cette liste.

## Présenter une collection

1. Dans le dossier `Ma collection`, créez un dossier `index` à côté de `01 Mon entrée`.
2. Enregistrez le texte ci-dessous dans `Ma collection/index/01 Introduction.md`.
3. Dans **Test → Site web**, ouvrez **Ma collection**.

```md
Je raconte ici ce que je fais pousser dans ma cuisine.
```

La phrase apparaît entre le titre **Ma collection** et le premier lien de la liste. Il n’y a pas de lien « index » dans le menu.

```text
Ma collection/
├── index/
│   └── 01 Introduction.md
└── 01 Mon entrée/
    └── 01 Texte.md
```

Si la liste disparaît, vérifiez l’emplacement du fichier.

Du texte directement dans `Ma collection` peut transformer cette collection en **entrée**. Les dossiers qu’elle contient deviennent alors des groupes de blocs.

Placez le texte de présentation dans `Ma collection/index` pour retrouver la liste.

## Choisir les liens du menu

- Pour [ajouter Ma page](/fr/concept/everything-is-a-folder/#creer-ma-page) à l’accueil, créez son dossier à côté de `Ma collection`.
- Pour afficher **Mes textes** à la place de **Ma collection**, écrivez ce titre dans `Ma collection/name.webt`. L’adresse reste `/ma-collection/`.
- Pour changer l’ordre des entrées, [numérotez les dossiers](/fr/cookbook/write-a-first-post/#changer-l-ordre). Pour retirer une entrée de la liste et garder son adresse, [ajoutez `unlisted.webt`](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse).

## Choisir soi-même l’ordre des liens

Pour proposer une sélection indépendante du menu, [écrivez une liste de lecture en Markdown](/fr/cookbook/make-a-reading-list/#choisir-les-liens).

Vous développez un thème ? Le [helper `menu`](/fr/reference/navigation-plans/#menu-automatique) construit la liste à partir du site. Pour donner à l’auteur la main sur les intitulés et les niveaux, faites aussi afficher [les blocs `navigation.webt`](/fr/reference/navigation-plans/#liste-manuelle) dans le template.
