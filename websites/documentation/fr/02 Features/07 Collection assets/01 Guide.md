# Donner une couverture à une collection

Pour afficher une photo sur `/ma-collection/` au-dessus de la liste des entrées, rangez-la dans la collection. Le [thème](/fr/reference/glossary/#theme) doit aussi prévoir une place pour cette photo.

## Préparer le dossier

Dans [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), créez `_assets` dans `Ma collection` et placez-y une photo. Le nom commence par un trait de soulignement. Cette photo appartient à la collection. Elle ne crée aucune entrée dans la liste.

```text
Ma collection/
├── _assets/
│   └── 01 Ma couverture.jpg
└── 01 Mon entrée/
    └── 01 Texte.md
```

## Afficher la première image

Dans [le layout d’index](/fr/developers/templates/#partager-le-rendu-entre-les-layouts), ouvrez `_templates/layout/index.hbs`. Ajoutez cet extrait juste **avant** `{{#each entries}}`, à l’intérieur de la condition `{{#if collection}}`.

```hbs
{{#with (firstBlockOfType collection.assets "image")}}
  {{image this alt=name variant="medium"}}
{{/with}}
```

Le helper `firstBlockOfType` choisit le premier bloc image de `collection.assets`. Si le dossier ne contient aucune photo, `{{#with}}` n’affiche rien.

Ouvrez **Ma collection**, puis **Mon entrée**. La couverture apparaît uniquement sur l’index de la collection.

`_assets` accepte aussi du son et de la vidéo. Les [réglages des médias](/fr/reference/media-settings/#images) s’appliquent comme dans une entrée. Gardez les styles et polices du thème dans `_templates/assets`.
