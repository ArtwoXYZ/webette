# Ajouter des tags et une date

Un **[tag](/fr/reference/glossary/#tag)** est un mot-clé que vous pouvez associer à plusieurs [entrées](/fr/reference/glossary/#entree). Vous pouvez ainsi retrouver les entrées qui parlent du même sujet, même si elles appartiennent à des collections différentes.

## Associer un tag à une entrée

Dans **Mon site**, la première entrée explique comment mettre du texte en gras avec le Markdown. Dans `Ma collection/01 Mon entrée`, créez `tag.webt` et écrivez un tag par ligne.

```text
texte
markdown
```

Vous choisissez les tags. Pour regrouper toutes vos entrées sur la mise en forme du texte, ajoutez `texte` dans le fichier `tag.webt` de chacune. Le nom du fichier est réservé et s’écrit au singulier.

## Retrouver les entrées par tag

Le [thème](/fr/reference/glossary/#theme) choisit comment utiliser les tags. Si vous voyez un lien **#texte** sur la page d’une entrée, cliquez dessus. Selon le site, vous y trouverez les entrées qui portent ce tag dans la collection ou sur tout le site.

La cartouche **Mon site** enregistre les tags sans les afficher. Vous pouvez les retrouver dans les [données de l’entrée](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index).

Si vous développez le site, voyez [comment afficher les tags et générer les listes](/fr/developers/tags-in-templates/#creer-les-pages-de-tags).

## Fixer une date

Vous commencez une entrée lundi et vous la relisez avec **Test**. Mercredi, vous retirez `draft.webt` et cliquez sur **Générer**. Pour webette, la date de création de l’entrée est celle du mercredi. C’est la première fois qu’elle fait partie du site généré.

Si vous corrigez le texte, webette actualise la date de modification à la prochaine génération. Si vous ajoutez seulement un tag, les deux dates restent les mêmes.

La date de création peut donc précéder la mise en ligne. Si vous changez d’ordinateur, [copiez aussi l’historique du site](/fr/reference/model-and-history/#changer-d-ordinateur) pour conserver les dates de vos entrées.

Pour choisir vous-même la date de publication, utilisez le [plugin de dates](/fr/features/plugins/#installer-un-plugin).

Dans ce cas, créez `created.webt` dans le dossier de l’entrée. Pour le 8 mars 2025, écrivez `2025-03-08`. Si vous connaissez la date de révision, indiquez-la dans `updated.webt`.

Une date sans heure correspond à minuit UTC. Si la page affiche la veille, [indiquez aussi l’heure et le fuseau](/fr/developers/tags-in-templates/#fixer-une-date).

La [référence des fichiers .webt](/fr/reference/webette-files/#fichiers-lus-par-un-plugin) distingue ces fichiers de ceux que webette lit directement.
