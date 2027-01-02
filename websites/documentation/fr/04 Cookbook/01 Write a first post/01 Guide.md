# Ajouter une entrée à une collection

Vous avez créé l’entrée **Contact** à côté de **Ma collection**. Pour qu’une nouvelle [entrée](/fr/reference/glossary/#entree) apparaisse dans la liste de la collection, créez son dossier **dans** `Ma collection`.

C’est ainsi que vous pouvez ajouter un article à un blog ou un projet à un portfolio. Chaque article ou projet est alors une entrée.

## Créer une deuxième entrée

Ouvrez `Ma collection` et créez un dossier `02 Mon autre entrée` à côté de `01 Mon entrée`.

<figure class="example">
  <div class="files"><b>Ma collection</b><span class="folder">01 Mon entrée</span><span class="folder new">02 Mon autre entrée</span></div>
  <div class="files"><b>02 Mon autre entrée</b><span class="new">01 Texte.md</span></div>
  <figcaption>En numérotant vos fichiers et vos dossiers, vous choisissez l’ordre des blocs, des entrées et des collections.</figcaption>
</figure>

Pour cette entrée, vous allez présenter une carte postale. Dans `02 Mon autre entrée`, créez le fichier `01 Texte.md`. Copiez ce texte et enregistrez.

```md
Voici la première carte postale de ma collection.

## Le salon jaune

Les fauteuils entourent une **table ronde**.
```

Dans l’aperçu, cliquez sur **Ma collection**, puis sur **Mon autre entrée**.

Le titre de la page vient du nom du dossier. Les deux paragraphes et l’intertitre **Le salon jaune** viennent du même fichier. Ils forment donc un seul **[bloc](/fr/reference/glossary/#bloc)** de texte.

Pour créer un intertitre en [Markdown](/fr/features/augmented-markdown/#ecrire-du-texte), commencez la ligne par `##` suivi d’un espace.

## Ajouter une image

<a href="/assets/images/salon.webp" download="02 Le salon jaune.webp">Téléchargez la carte postale du salon jaune</a>. Glissez le fichier `02 Le salon jaune.webp` dans `02 Mon autre entrée`, à côté de `01 Texte.md`.

Regardez la page **Mon autre entrée** dans l’aperçu. La carte postale apparaît sous le texte.

<figure class="example">
  <div class="files"><b>02 Mon autre entrée</b><span>01 Texte.md</span><span class="new">02 Le salon jaune.webp</span></div>
  <div class="paper"><b>Mon autre entrée</b><span>Voici la première carte postale de ma collection.</span><strong>Le salon jaune</strong><span>Les fauteuils entourent une <strong>table ronde</strong>.</span><img src="/assets/images/salon.webp" width="1440" height="1031" alt="Des fauteuils jaunes autour d’une table ronde"></div>
  <figcaption>Votre entrée contient maintenant deux blocs. Le thème de Mon site les affiche dans l’ordre des fichiers. La <a href="https://commons.wikimedia.org/wiki/File:Rissh%C5%8D_K%C5%8Dsei_Kai_Temple_-_Reception_Room.jpg">carte postale</a> est dans le domaine public.</figcaption>
</figure>

## Ajouter un résumé

Revenez à l’[index](/fr/reference/glossary/#index) de **Ma collection**. Pour aider vos lecteurs à choisir une entrée, vous pouvez afficher un résumé sous son titre.

Dans `02 Mon autre entrée`, à côté de `01 Texte.md`, créez un fichier nommé `description.webt`. Écrivez-y cette phrase et enregistrez.

```text
Une carte postale de 1964.
```

![L’index de Ma collection affiche deux liens. Le résumé « Une carte postale de 1964. » apparaît sous le deuxième.](block: 02 Articles.png)

webette reconnaît le nom [`description.webt`](/fr/reference/webette-files/#description-webt) et utilise ce texte comme résumé de l’entrée. Le [thème](/fr/reference/glossary/#theme) de **Mon site** l’affiche sur l’index de la collection, sous le lien **Mon autre entrée**.

Cliquez sur **Mon autre entrée**. Vous retrouvez le texte et l’image sur la page de l’entrée.

> [!CHECK]
> Si le résumé apparaît à la fin du texte, vérifiez le nom du fichier. webette lit `description.webt.txt` comme un bloc de texte. Retirez le dernier `.txt` pour obtenir `description.webt`.

## Changer l’ordre

Dans le nom du dossier `02 Mon autre entrée`, remplacez `02` par `00`. Regardez l’index de la collection dans l’aperçu.

<figure class="example sequence">
  <div class="files"><b>Ma collection</b><span class="folder new">00 Mon autre entrée</span><span class="folder">01 Mon entrée</span></div>
  <div class="paper"><b>Ma collection</b><span class="sample-link">Mon autre entrée</span><small>Une carte postale de 1964.</small><span class="sample-link">Mon entrée</span></div>
  <figcaption>Le titre et le résumé passent ensemble en tête de liste. L’adresse de la page reste la même.</figcaption>
</figure>

Pour la suite, redonnez au dossier son nom `02 Mon autre entrée`. Les entrées reprennent leur ordre de départ.
