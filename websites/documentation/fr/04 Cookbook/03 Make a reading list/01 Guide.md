# Faire une liste de lecture

Reprenez la [cartouche Blog](/fr/concept/learn-more/) après avoir [écrit votre premier billet](/fr/cookbook/write-a-first-post/). Vous allez ajouter une page à la racine du site tout en conservant l’accueil.

## Choisissez les liens

Dans le dossier du site, créez `Liste de lecture/01 Liens.md`. Écrivez ces quatre lignes dans le fichier.

```md
- [À propos de ce journal](collection: root, entry: About)
- [Une promenade matinale](collection: Posts, entry: Au petit jour)
- [Aller directement sur la jetée](collection: Posts, entry: Au petit jour#Sur la jetée)
- [Tous les billets](collection: Posts)
```

## Ajoutez un lien depuis l’accueil

Ouvrez `index/01 Introduction.md`. Sautez une ligne après le dernier paragraphe et ajoutez ce lien.

```md
[Par où commencer ?](collection: root, entry: Liste de lecture)
```

## Essayez chaque lien

Depuis l’accueil, cliquez sur le nouveau lien. La liste se trouve à l’adresse `/liste-de-lecture/`. Le troisième lien mène à `/posts/au-petit-jour/#sur-la-jetee`. Ajoutez un paragraphe au-dessus du titre dans la lettre, puis essayez à nouveau ce lien.

Si la destination est introuvable, consultez le journal. Comparez le texte qui suit `#` au titre du passage dans le fichier d’origine. Pour obtenir une liste qui évolue avec le site, utilisez un [plan de navigation](/fr/reference/navigation-plans/).
