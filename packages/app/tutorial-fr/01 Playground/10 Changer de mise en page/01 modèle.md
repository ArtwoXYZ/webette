## Trouvez la ligne qui choisit le modèle

À la racine du site, ouvrez `webette.config.ts` avec un éditeur de texte. Cherchez cette ligne dans `templates.custom.entry`.

```ts
'playground/changer-de-mise-en-page': 'layout/playground-custom-entry.hbs',
```

Ajoutez `//` au début de cette ligne et enregistrez. L’étiquette disparaît. Retirez les deux barres obliques pour la faire revenir.

## Ouvrez le modèle

Le fichier `_templates/layout/playground-custom-entry.hbs` reprend le modèle des autres exercices et lui donne aussi le texte d’une étiquette. Modifiez le texte entre guillemets. Seule cette page change.

Vous venez de changer la présentation d’une page sans toucher à son contenu.
