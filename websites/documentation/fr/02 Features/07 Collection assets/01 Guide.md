# Donner une couverture à une rubrique

Pour afficher une photo sur `/articles/` au-dessus de la liste des articles, rangez-la dans la collection. Le thème doit aussi prévoir une place pour cette photo.

## Préparer le dossier

Dans [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), créez `_assets` dans `Articles` et placez-y une photo. Le nom commence par un trait de soulignement. La photo ne crée aucune page et la rubrique conserve sa liste.

```text
Articles/
├── _assets/
│   └── 01 Ma couverture.jpg
└── 01 Mon article/
    └── 01 Texte.md
```

## Afficher la première image

Dans [le layout d’index](/fr/developers/templates/#partager-le-rendu-entre-les-layouts), ouvrez `_templates/layout/index.hbs`. Ajoutez cet extrait juste **avant** `{{#each entries}}`, à l’intérieur de la condition `{{#if collection}}`.

```hbs
{{#with (firstBlockOfType collection.assets "image")}}
  {{image this alt=name variant="medium"}}
{{/with}}
```

Le helper `firstBlockOfType` choisit le premier bloc image de `collection.assets`. Si le dossier ne contient aucune photo, `{{#with}}` n’affiche rien. Vérifiez la rubrique **Articles**, puis l’article lui-même. La couverture appartient uniquement à la rubrique.

`_assets` accepte aussi du son et de la vidéo. Les [réglages des médias](/fr/reference/media-settings/#images) s’appliquent comme dans une entrée. Gardez les styles et polices du thème dans `_templates/assets`.
