# Donner une couverture à une collection

Pour afficher une photo sur `/ma-collection/` au-dessus de la liste des entrées, rangez-la dans la collection. Le [thème](/fr/reference/glossary/#theme) doit aussi prévoir une place pour cette photo.

## Préparer le dossier

À l’intérieur de la collection, créez un dossier `_assets` et placez-y une photo. Ce nom réservé indique à webette de ranger l’image dans `collection.assets`. La liste `entries` garde uniquement les entrées de la collection.

<figure class="example">
  <div class="files"><b>Ma collection</b><span class="folder new">_assets</span><span class="inside">01 Trois pots près de la fenêtre.jpg</span><span class="folder">01 Mon entrée</span></div>
  <div class="paper"><b>Ma collection</b><span class="photo" role="img" aria-label="Trois pots près de la fenêtre"></span><span class="sample-link">Mon entrée</span></div>
  <figcaption>La couverture appartient à la collection. Le layout de l’index lui donne une place entre le titre et la liste.</figcaption>
</figure>

## Afficher la première image

Dans [le layout d’index](/fr/developers/templates/#partager-le-rendu-entre-les-layouts), ouvrez `_templates/layout/index.hbs`. Ajoutez cet extrait juste **avant** `{{#each entries}}`, à l’intérieur de la condition `{{#if collection}}`.

```hbs
{{#with (firstBlockOfType collection.assets "image")}}
  {{image this alt=name variant="medium"}}
{{/with}}
```

Le helper `firstBlockOfType` choisit le premier bloc image de `collection.assets`. Si le dossier ne contient aucune photo, `{{#with}}` n’affiche rien.

`alt=name` reprend le nom du bloc sans le numéro ni l’extension. Le fichier `01 Trois pots près de la fenêtre.jpg` fournit donc « Trois pots près de la fenêtre » comme texte de remplacement.

Ouvrez **Ma collection**, puis **Mon entrée**. La couverture apparaît uniquement sur l’index de la collection.

`_assets` accepte aussi du son et de la vidéo. Les [réglages des médias](/fr/reference/media-settings/#images) s’appliquent comme dans une entrée. Gardez les styles et polices du thème dans `_templates/assets`.
