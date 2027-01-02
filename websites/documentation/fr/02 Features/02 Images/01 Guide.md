# Ajouter une image

Pour ajouter une image à une [entrée](/fr/reference/glossary/#entree), glissez-la dans le dossier de cette entrée. L’image forme un nouveau [bloc](/fr/reference/glossary/#bloc). Vous pouvez l’afficher à la suite du texte ou entre deux paragraphes.

Pour essayer avec **Mon site**, <a href="/assets/images/salon.webp" download="02 Le salon jaune.webp">téléchargez la carte postale du salon jaune</a>. Placez `02 Le salon jaune.webp` dans `Ma collection/01 Mon entrée`, à côté de `01 Texte.md`.

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Texte.md</span><span class="new">02 Le salon jaune.webp</span></div>
  <div class="paper"><b>Mon entrée</b><span>Pour modifier ce texte, ouvrez le fichier 01 Texte.md.</span><strong>Mon intertitre</strong><span>Pour écrire <strong>en gras</strong>, ajoutez deux astérisques de chaque côté du texte.</span><img src="/assets/images/salon.webp" width="1440" height="1031" alt="Des fauteuils jaunes autour d’une table ronde"></div>
  <figcaption>Le thème de Mon site affiche les blocs dans l’ordre des fichiers. Cette <a href="https://commons.wikimedia.org/wiki/File:Rissh%C5%8D_K%C5%8Dsei_Kai_Temple_-_Reception_Room.jpg">carte postale de 1964</a> est dans le domaine public.</figcaption>
</figure>

Le [thème](/fr/reference/glossary/#theme) de **Mon site** se sert du nom du fichier pour décrire l’image aux personnes qui utilisent un lecteur d’écran. Le fichier `02 Le salon jaune.webp` donne donc « Le salon jaune ». Vous pouvez aussi écrire une description plus précise dans le texte.

## Placer l’image dans le texte

Ouvrez `01 Texte.md`. Remplacez son contenu par ce texte et enregistrez.

```md
Voici la première carte postale de ma collection.

![Des fauteuils jaunes autour d’une table ronde](block: 02 Le salon jaune.webp)

Les fauteuils entourent une table ronde.
```

Dans l’aperçu, la carte postale apparaît maintenant entre les deux paragraphes.

Le `!` indique qu’il faut afficher l’image. Entre crochets, décrivez ce qu’elle montre pour les personnes qui ne la voient pas. Après `block:`, reprenez le nom du fichier, avec son numéro et son extension.

## Ajouter une légende

La légende est un texte visible à côté de l’image. Remplacez la ligne de l’image par celle-ci.

```md
![Des fauteuils jaunes autour d’une table ronde](block: 02 Le salon jaune.webp, figure: true, caption: Carte postale de 1964.)
```

`figure: true` réunit l’image et sa légende. Le texte après `caption:` s’affiche sous l’image dans **Mon site**.

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span class="new">01 Texte.md</span><span>02 Le salon jaune.webp</span></div>
  <div class="paper"><b>Mon entrée</b><span>Voici la première carte postale de ma collection.</span><img src="/assets/images/salon.webp" width="1440" height="1031" alt="Des fauteuils jaunes autour d’une table ronde"><small>Carte postale de 1964.</small><span>Les fauteuils entourent une table ronde.</span></div>
  <figcaption>Les deux fichiers n’ont pas bougé. Le bloc de texte indique maintenant où placer l’image et quelle légende afficher.</figcaption>
</figure>

## Choisir une taille

Si votre site produit plusieurs tailles d’image, vous pouvez demander une version plus petite avec `variant: small`.

```md
![Des fauteuils jaunes autour d’une table ronde](block: 02 Le salon jaune.webp, variant: small, figure: true, caption: Le salon de réception, Japon, 1964.)
```

La légende reste « Le salon de réception, Japon, 1964. » Une virgule sépare deux options seulement si elle est suivie d’un mot puis de `:`. Dans ce cas, vous pouvez écrire `%2C` pour garder la virgule dans la légende.

Les tailles disponibles dépendent des [réglages des images](/fr/reference/media-settings/#images). Les noms prévus sont `small`, `medium`, `large` et `default`. Une taille manquante peut donner l’image d’origine.

> [!NOTE]
> Même si vous affichez une petite image, webette peut aussi copier l’original sur le site. Si l’appareil a enregistré la position GPS et que vous souhaitez la garder privée, [retirez-la de la photo utilisée dans le site](/fr/reference/media-settings/#comprendre-un-resultat-inattendu) avant de publier.

## Si l’image apparaît deux fois

Si vous voyez l’image entre les paragraphes **et** après le texte, le thème affiche tous les blocs, y compris ceux que vous avez déjà intégrés au texte. La correction se fait dans le [template qui affiche les images](/fr/developers/media-in-templates/#afficher-une-image-une-seule-fois).
