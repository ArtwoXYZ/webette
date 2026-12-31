# Organiser le menu et les index

Ouvrez [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel). La page d’accueil affiche un **menu** avec un lien vers Articles. Cliquez dessus. La page qui réunit les articles est l’**index de la collection**. Sa liste se met à jour quand vous ajoutez un dossier d’article.

## Introduire une rubrique

1. Dans le dossier `Articles`, créez un dossier `index` à côté de `01 Mon article`.
2. Enregistrez le texte ci-dessous dans `Articles/index/01 Introduction.md`.
3. Dans **Test → Site web**, ouvrez **Articles**.

```md
Je raconte ici ce que je fais pousser dans ma cuisine.
```

La phrase apparaît entre le titre **Articles** et le premier lien de la liste. Il n’y a pas de lien « index » dans le menu.

```text
Articles/
├── index/
│   └── 01 Introduction.md
└── 01 Mon article/
    └── 01 Texte.md
```

Si la liste a disparu, vérifiez l’emplacement du fichier. Du texte directement dans `Articles` peut en faire [une page avec des groupes de blocs](/fr/concept/everything-is-a-folder/#une-page-ou-une-rubrique). Le dossier `index` permet de présenter la rubrique sans changer son rôle.

## Choisir les liens du menu

- Pour [ajouter Ma page](/fr/concept/everything-is-a-folder/#creer-ma-page) à l’accueil, créez son dossier à côté de `Articles`.
- Pour afficher **Mes textes** à la place de **Articles**, écrivez ce titre dans `Articles/name.webt`. L’adresse reste `/articles/`.
- Pour changer l’ordre des articles, [numérotez les dossiers](/fr/cookbook/write-a-first-post/#changer-l-ordre). Pour retirer un article de la liste et garder son adresse, [ajoutez `unlisted.webt`](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse).

## Choisir soi-même l’ordre des liens

Pour proposer une sélection indépendante du menu, [écrivez une liste de lecture en Markdown](/fr/cookbook/make-a-reading-list/#choisir-les-liens).

Vous développez un thème ? Le [helper `menu`](/fr/reference/navigation-plans/#menu-automatique) construit la liste à partir du site. Pour donner à l’auteur la main sur les intitulés et les niveaux, faites aussi afficher [les blocs `navigation.webt`](/fr/reference/navigation-plans/#liste-manuelle) dans le template.
