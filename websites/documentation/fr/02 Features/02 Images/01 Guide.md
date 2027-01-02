# Ajouter une image

Pour ajouter une image à une [entrée](/fr/reference/glossary/#entree), glissez-la dans le dossier de cette entrée. L’image forme un nouveau [bloc](/fr/reference/glossary/#bloc). Vous pouvez l’afficher à la suite du texte ou entre deux paragraphes.

Pour essayer avec **Mon site**, <a href="/assets/images/fr/features/console/console.jpg" download="02 Image.jpg">téléchargez cette image de la console webette</a>. Dans `Ma collection/01 Mon entrée`, placez le fichier `02 Image.jpg` à côté de `01 Texte.md`. Vous pouvez aussi utiliser une de vos photos au format JPEG en lui donnant le même nom.

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Texte.md</span><span class="new">02 Image.jpg</span></div>
  <div class="paper"><b>Mon entrée</b><span>Pour modifier ce texte, ouvrez le fichier 01 Texte.md.</span><strong>Mon intertitre</strong><span>Pour écrire <strong>en gras</strong>, ajoutez deux astérisques de chaque côté du texte.</span><img src="/assets/images/fr/features/console/console.jpg" width="1060" height="708" alt="La console webette"></div>
  <figcaption>Le thème de Mon site affiche les blocs dans l’ordre des fichiers. L’image arrive après le texte.</figcaption>
</figure>

Le [thème](/fr/reference/glossary/#theme) de **Mon site** se sert du nom du fichier pour décrire l’image aux personnes qui utilisent un lecteur d’écran. Le nom `02 Image.jpg` donne donc « Image ». Pour préciser ce qu’elle montre, vous pouvez l’appeler `02 La console webette.jpg` ou écrire vous-même sa description dans le texte.

## Placer l’image dans le texte

Pour la suite, gardez le nom `02 Image.jpg`. Ouvrez `01 Texte.md`. Entre deux paragraphes, ajoutez la ligne qui commence par `!`, comme dans cet exemple.

```md
Ouvrez votre site dans la console webette.

![La console webette](block: 02 Image.jpg)

Cliquez sur Test, puis sur Site web.
```

Le `!` indique qu’il faut afficher l’image. Entre crochets, décrivez ce qu’elle montre pour les personnes qui ne la voient pas. Après `block:`, reprenez le nom du fichier, avec son numéro et son extension.

## Ajouter une légende

La légende est un texte visible à côté de l’image. Remplacez la ligne de l’image par celle-ci.

```md
![La console webette](block: 02 Image.jpg, figure: true, caption: Le bouton Test se trouve en bas à gauche.)
```

`figure: true` réunit l’image et sa légende. Le texte après `caption:` s’affiche sous l’image dans **Mon site**.

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span class="new">01 Texte.md</span><span>02 Image.jpg</span></div>
  <div class="paper"><b>Mon entrée</b><span>Ouvrez votre site dans la console webette.</span><img src="/assets/images/fr/features/console/console.jpg" width="1060" height="708" alt="La console webette"><small>Le bouton Test se trouve en bas à gauche.</small><span>Cliquez sur Test, puis sur Site web.</span></div>
  <figcaption>Les deux fichiers n’ont pas bougé. Le bloc de texte indique maintenant où placer l’image et quelle légende afficher.</figcaption>
</figure>

## Choisir une taille

Si votre site produit plusieurs tailles d’image, vous pouvez demander une version plus petite avec `variant: small`.

```md
![La console webette](block: 02 Image.jpg, variant: small, figure: true, caption: Cliquez sur Test, puis sur Site web.)
```

La légende reste « Cliquez sur Test, puis sur Site web. » Une virgule sépare deux options seulement si elle est suivie d’un mot puis de `:`. Dans ce cas, vous pouvez écrire `%2C` pour garder la virgule dans la légende.

Les tailles disponibles dépendent des [réglages des images](/fr/reference/media-settings/#images). Les noms prévus sont `small`, `medium`, `large` et `default`. Une taille manquante peut donner l’image d’origine.

> [!NOTE]
> Même si vous affichez une petite image, webette peut aussi copier l’original sur le site. Si l’appareil a enregistré la position GPS et que vous souhaitez la garder privée, [retirez-la de la photo utilisée dans le site](/fr/reference/media-settings/#comprendre-un-resultat-inattendu) avant de publier.

## Si l’image apparaît deux fois

Si vous voyez l’image entre les paragraphes **et** après le texte, le thème affiche tous les blocs, y compris ceux que vous avez déjà intégrés au texte. La correction se fait dans le [template qui affiche les images](/fr/developers/media-in-templates/#afficher-une-image-une-seule-fois).
