# Ajouter des tags et une date

Une entrée sur vos semis peut avoir sa place dans une collection de photos et parler à la fois de jardinage et de cuisine. Les [tags](/fr/reference/glossary/#tag) permettent de retrouver les autres entrées qui parlent de ces sujets, même dans une autre collection.

## Associer un tag à une entrée

Créez `tag.webt` dans le dossier de l’entrée. Écrivez un mot ou une expression par ligne.

```text
semis
cuisine
```

Le dossier de l’entrée reste en place. Vous pouvez donner les mêmes tags à d’autres entrées, par exemple à un texte sur la germination.

## Retrouver les entrées par tag

Un thème peut afficher les tags sous chaque entrée. Si **semis** est un lien, ouvrez-le pour voir les autres entrées qui portent ce tag. Selon le site, la liste couvre la collection en cours ou toutes les collections.

Certains thèmes affichent les tags en texte simple. D’autres les utilisent uniquement pour filtrer les entrées.

Si vous développez le site, voyez [comment afficher les tags et générer les listes](/fr/developers/tags-in-templates/#creer-les-pages-de-tags).

## Fixer une date

Par défaut, webette retient la date de première génération et celle de la dernière modification. Pour donner à une ancienne entrée sa date de publication d’origine, il faut que votre site utilise le [plugin de dates](/fr/features/plugins/#installer-un-plugin).

Dans ce cas, créez `created.webt` dans le dossier de l’entrée. Pour le 8 mars 2025, écrivez `2025-03-08`. Si vous connaissez la date de révision, indiquez-la dans `updated.webt`.

La [référence des fichiers .webt](/fr/reference/webette-files/#fichiers-lus-par-un-plugin) distingue ces fichiers de ceux que webette lit directement.
