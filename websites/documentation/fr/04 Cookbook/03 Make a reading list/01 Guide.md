# Créer une liste de lecture

Proposez trois façons de lire [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel). Le premier lien ouvre l’article, le deuxième va directement au matériel et le dernier affiche toute la rubrique. Vous pourrez ensuite compléter la liste à votre rythme.

## Choisir les liens

Créez un dossier `Liste de lecture` à côté de `Articles`. Dans ce dossier, enregistrez les trois lignes suivantes sous le nom `01 Liens.md`.

```md
- [Lire le premier article](collection: Articles, entry: Mon article)
- [Préparer le matériel](collection: Articles, entry: Mon article#Le matériel)
- [Parcourir les articles](collection: Articles)
```

Le texte entre crochets est celui que les lecteurs voient. Dans les parenthèses, `collection` indique la rubrique et `entry` désigne la page. Après `#`, recopiez le [titre du passage](/fr/features/augmented-markdown/#viser-un-intertitre).

## Guider le lecteur depuis l’accueil

Le menu de cette cartouche inclut déjà **Liste de lecture**. Pour inviter à commencer par cette page dans le texte d’accueil, ajoutez ce paragraphe dans `index/01 Accueil.md`.

```md
Si vous débutez, [voici mes conseils de lecture](collection: root, entry: Liste de lecture).
```

Ici, `root` indique que `Liste de lecture` se trouve à la racine du site.

## Vérifier les destinations

Dans **Test → Site web**, suivez le lien que vous venez d’ajouter. L’adresse se termine par `/liste-de-lecture/`. Essayez les trois liens et revenez à la liste avec le bouton précédent du navigateur.

Le deuxième doit mener à `/articles/mon-article/#le-materiel`. Si le texte est trop court pour défiler, vérifiez l’adresse. Pour rendre l’effet visible, ajoutez quelques paragraphes au-dessus de « Le matériel » dans `01 Texte.md`.

Pour une liste qui grandit avec chaque nouvel article, [présentez la rubrique sur son index](/fr/features/navigation-and-indexes/#introduire-une-rubrique).
