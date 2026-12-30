## Trouvez la ligne qui choisit le modèle

À la racine du site, ouvrez `webette.config.ts` avec un éditeur de texte. Cherchez cette ligne dans `templates.custom.entry`.

```ts
'playground/changer-de-mise-en-page': 'layout/playground-custom-entry.hbs',
```

Ajoutez `//` au début de cette ligne et enregistrez. L’étiquette disparaît. Retirez les deux barres obliques pour la faire revenir.

## Ouvrez le modèle

Dans le dossier `_templates`, ouvrez `layout`, puis `playground-custom-entry.hbs`. Remplacez « Mise en page sur mesure » par « Mon modèle » et enregistrez. Seule l’étiquette de cette page change.
