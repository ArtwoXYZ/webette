# Titres et descriptions

Le titre vient habituellement du nom du dossier. Pour afficher un titre plus long, écrivez-le sur une ligne dans `name.webt`, à l’intérieur de l’entrée ou de la collection.

```text
Lettres/01 Au petit jour/
├── name.webt
├── description.webt
└── 01 Récit.md
```

Essayez **Au petit jour sur le fleuve** dans `name.webt` et **En route pour le bac avant le petit déjeuner.** dans `description.webt`. L’adresse reste `/lettres/au-petit-jour/`.

## Affichez les deux dans un modèle

```hbs
<h1>{{displayName entry}}</h1>
{{#if entry.description}}
  <p>{{entry.description}}</p>
{{/if}}
```

La fonction `displayName` utilise le titre choisi ou, à défaut, le nom ordinaire. Pour une collection, écrivez `{{displayName collection}}`. La description est du texte brut. Vous pouvez la placer sous le titre dans une liste.

Pour modifier l’adresse de la page, consultez [Noms et adresses](/fr/reference/names-and-addresses/).
