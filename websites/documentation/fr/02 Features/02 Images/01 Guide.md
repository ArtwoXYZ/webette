# Ajouter une photo

Pour ajouter une photo à une [entrée](/fr/reference/glossary/#entree), placez le fichier image dans son dossier. Vous pouvez lui donner sa propre place parmi les blocs ou l’insérer au milieu d’un texte.

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Texte.md</span><span class="new">02 Photo.jpg</span></div>
  <div class="paper"><b>Mon entrée</b><span>J’ai réservé un coin de la cuisine pour mes semis.</span><span class="photo" role="img" aria-label="Illustration de trois pots près de la fenêtre"></span></div>
  <figcaption>Le thème de cet exemple affiche les blocs dans l’ordre des fichiers. La photo arrive après le texte.</figcaption>
</figure>

Pour une photo qui s’affiche seule, le [thème](/fr/reference/glossary/#theme) choisit le texte de remplacement. Celui de **Mon site** reprend le nom du bloc. Avec `02 Trois pots près de la fenêtre.jpg`, il fournit « Trois pots près de la fenêtre » aux lecteurs d’écran.

Pour choisir ce texte sans renommer `02 Photo.jpg`, placez l’image dans un bloc de texte.

## Placer la photo dans le texte

Supposons que vous préfériez voir la photo entre deux paragraphes. Gardez les deux fichiers à leur place. Dans `01 Texte.md`, insérez une ligne qui commence par `!` à l’endroit voulu.

```md
J’ai réservé un coin de la cuisine pour mes semis.

![Trois pots près de la fenêtre](block: 02 Photo.jpg)

La lumière y entre dès le matin.
```

Entre crochets, décrivez ce que montre la photo pour les personnes qui ne la voient pas. Après `block:`, reprenez le nom du fichier de l’image, avec son numéro et son extension.

## Ajouter une légende

Le texte entre crochets sert de remplacement à l’image. Une légende, elle, est visible à côté de la photo. Remplacez la ligne de l’image par celle-ci.

```md
![Trois pots près de la fenêtre](block: 02 Photo.jpg, figure: true, caption: Jour 1)
```

`figure: true` réunit la photo et la légende. Le texte après `caption:` s’affiche sous la photo dans un thème classique.

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span class="new">01 Texte.md</span><span>02 Photo.jpg</span></div>
  <div class="paper"><b>Mon entrée</b><span>J’ai réservé un coin de la cuisine pour mes semis.</span><span class="photo" role="img" aria-label="Trois pots près de la fenêtre"></span><small>Jour 1</small><span>La lumière y entre dès le matin.</span></div>
  <figcaption>Le fichier image n’a pas bougé. C’est le bloc de texte qui indique où placer la photo et quelle légende afficher.</figcaption>
</figure>

## Choisir une taille

Si votre site produit plusieurs tailles d’image, vous pouvez demander une version plus petite dans le texte.

```md
![Trois pots près de la fenêtre](block: 02 Photo.jpg, variant: small, figure: true, caption: Jour 1, le matin)
```

Ici, `variant: small` choisit la taille et la légende reste « Jour 1, le matin ». Une virgule sépare deux options seulement si elle est suivie d’un mot puis de `:`. Pour écrire « Jour 1, vue : face », utilisez `caption: Jour 1%2C vue : face`.

Les tailles disponibles dépendent des [réglages des images](/fr/reference/media-settings/#images). Les noms prévus sont `small`, `medium`, `large` et `default`. Une taille manquante peut donner l’image d’origine.

> [!NOTE]
> Choisir une petite image change l’affichage. webette peut aussi envoyer l’original avec le site. Si l’appareil a enregistré la position GPS et que vous souhaitez la garder privée, [retirez-la de la photo utilisée dans le site](/fr/reference/media-settings/#comprendre-un-resultat-inattendu) avant de publier.

## Si la photo apparaît deux fois

Si vous voyez la photo entre les paragraphes **et** après le texte, le thème affiche tous les blocs, y compris ceux que vous avez déjà intégrés au texte. La correction se fait dans le [template qui affiche les images](/fr/developers/media-in-templates/#afficher-une-photo-une-seule-fois).
