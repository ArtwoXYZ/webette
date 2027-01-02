# Menus et listes de liens

Le menu peut suivre l’organisation des dossiers ou une liste de liens choisie par l’auteur. Le thème détermine comment il s’affiche.

## Choisir les liens

| Besoin | Où intervenir |
| --- | --- |
| Reprendre automatiquement les collections et les entrées | Le thème utilise [`{{#menu}}`](/fr/reference/navigation-plans/#menu-automatique). Les dossiers et la visibilité déterminent les liens disponibles. |
| Choisir les liens, les groupes et leur ordre | Écrivez un [plan de navigation](/fr/reference/navigation-plans/#liste-manuelle) dans `navigation.webt`. Le thème doit afficher ce type de bloc. |
| Insérer quelques liens dans une page | Utilisez une [liste Markdown](/fr/features/augmented-markdown/#lier-deux-pages) dans un bloc de texte. |

## Liste dans un bloc Markdown

Une liste de liens peut pointer vers plusieurs niveaux du site. Pour une collection `Infos` qui contient l’entrée `Horaires` et son intertitre `## Accès en bus`, les trois destinations s’écrivent ainsi.

```md
- [Toutes les informations](collection: Infos)
- [Les horaires](collection: Infos, entry: Horaires)
- [Les bus](collection: Infos, entry: Horaires#Accès en bus)
```

Pour une liste sur sa propre page, placez le bloc dans un dossier d’entrée. Le lien suivant mène à une entrée `Liens` hors collection.

```md
[Liens utiles](collection: root, entry: Liens)
```

## Un lien manque ou reste visible

Le menu automatique tient compte des [entrées non listées](/fr/features/draft-ignore-and-unlisted/). Un plan manuel peut [modifier ces filtres](/fr/reference/navigation-plans/#options-et-filtres). Les liens écrits dans un bloc de texte restent tels quels.
