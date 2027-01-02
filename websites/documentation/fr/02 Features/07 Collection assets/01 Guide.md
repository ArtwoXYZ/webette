# Donner une couverture à une collection

Une image de couverture peut présenter toute une collection. Vous allez la ranger dans le dossier de la collection, puis indiquer dans votre [thème](/fr/reference/glossary/#theme) où l’afficher sur l’[index](/fr/reference/glossary/#index).

## Préparer le dossier

Dans `Ma collection`, créez le dossier `_assets` et placez-y une image. Pour cet exemple, vous pouvez <a href="/assets/images/fr/features/console/console.jpg" download="01 La console webette.jpg">télécharger la capture de la console</a> et l’appeler `01 La console webette.jpg`.

Le nom `_assets` est réservé. webette y repère les médias de la collection et les regroupe dans `collection.assets`. La liste `entries` contient toujours les entrées de la collection.

<figure class="example">
  <div class="files"><b>Ma collection</b><span class="folder new">_assets</span><span class="inside">01 La console webette.jpg</span><span class="folder">01 Mon entrée</span></div>
  <div class="paper"><b>Ma collection</b><img src="/assets/images/fr/features/console/console.jpg" width="1060" height="708" alt="La console webette"><span class="sample-link">Mon entrée</span></div>
  <figcaption>La couverture appartient à la collection. Le layout de l’index lui donne une place entre le titre et la liste.</figcaption>
</figure>

## Afficher la première image

Dans **Mon site**, ouvrez [le layout des index](/fr/developers/templates/#partager-le-rendu-entre-les-layouts), `_templates/layout/index.hbs`. Ajoutez cet extrait juste **avant** `{{#each entries}}`, à l’intérieur de la condition `{{#if collection}}`.

```hbs
{{#with (firstBlockOfType collection.assets "image")}}
  {{image this alt=name variant="medium"}}
{{/with}}
```

Le helper `firstBlockOfType` choisit le premier bloc image de `collection.assets`. Si le dossier ne contient aucune image, `{{#with}}` n’affiche rien.

`alt=name` reprend le nom du bloc sans le numéro ni l’extension. Le fichier `01 La console webette.jpg` fournit donc « La console webette » comme texte de remplacement.

Ouvrez **Ma collection**, puis **Mon entrée**. La couverture apparaît uniquement sur l’index de la collection.

`_assets` accepte aussi du son et de la vidéo. Les [réglages des médias](/fr/reference/media-settings/#images) s’appliquent comme dans une entrée. Gardez les styles et polices du thème dans `_templates/assets`.
