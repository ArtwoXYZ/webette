## Les modèles

### Un pied de page commun

Les liens tout en bas de cette page viennent de [footer.hbs](https://tangled.org/artwo.xyz/webette/blob/main/websites/webette.org/_templates/partial/footer.hbs). Pour ajouter le manuel au bas des six pages de la vitrine, on a modifié ce seul fichier.

### Une grille pour les photos, une colonne pour les textes

Dans `_templates/layout`, créez un modèle HTML avec Handlebars pour les albums et un autre pour les articles. Indiquez dans `webette.config.ts` quelle rubrique utilise chaque modèle. [Voir comment les modèles s’assemblent](https://doc.webette.org/fr/features/templates-and-layouts/).
