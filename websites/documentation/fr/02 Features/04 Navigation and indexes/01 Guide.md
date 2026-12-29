# Menus et index

webette peut créer un index à la racine `/` et à l’adresse de chaque collection. Le modèle choisit ce que l’on y voit. Un journal peut afficher le titre des billets, un portfolio la première photo de chaque projet.

## Ajoutez une introduction

Créez un dossier `index` à la racine du site. Écrivez votre présentation dans `01 Bienvenue.md`. Le modèle de la page d’accueil reçoit ce texte dans `blocks`. Pour présenter une collection, placez le dossier `index` dans la collection concernée.

```text
Lettres/
├── index/
│   └── 01 Présentation.md
├── 01 Au petit jour/
│   └── 01 Récit.md
└── 02 Le retour/
    └── 01 Récit.md
```

Si vous déposez la présentation directement dans `Lettres`, la collection risque de devenir une entrée. Les deux lettres apparaîtront alors comme des groupes de blocs sur une seule page. Gardez bien l’introduction dans `index`.

## Choisissez l’ordre de lecture

Une entrée peut contenir un fichier `navigation.webt`. Si le modèle sait afficher les blocs de navigation, il présentera les liens dans l’ordre de votre choix.

```text
name: Deux lettres
- collection: Lettres
  - entry: Le retour
  - entry: Au petit jour
```

Décalez chaque niveau de deux espaces. Laissez le fichier vide pour obtenir le menu de tout le site. Dans le modèle, la fonction `menu` peut également produire un menu qui suit l’évolution des dossiers.

Consultez les [plans de navigation](/fr/reference/navigation-plans/) pour les filtres ou le guide [Changer la page d’accueil](/fr/cookbook/change-the-home-page/) pour choisir une autre mise en page.
