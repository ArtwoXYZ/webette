# Créer un site à partir de zéro

Vous allez créer vous-même un site web à partir d’un dossier vide. Pour l’exemple, on lui donnera le titre **Mon site**.

Créez ce dossier où vous voulez et donnez-lui le nom de votre choix. Dans le manuel, il s’appelle `mon-site`.

## Écrire le texte de l’accueil

Dans `mon-site`, créez un dossier `index`. Ce nom est réservé par webette. À cet endroit, le contenu du dossier s’affichera sur la page d’accueil.

Dans `index`, créez le fichier `01 Accueil.md`. Copiez cette phrase et enregistrez le fichier.

**`index/01 Accueil.md`**

```md
Bienvenue sur mon site.
```

Ce fichier est votre premier **[bloc](/fr/reference/glossary/#bloc)** de texte. Les chemins indiqués au-dessus des exemples, comme `index/01 Accueil.md`, partent du dossier `mon-site`.

## Créer une collection et sa première entrée

Pour créer une **[entrée](/fr/reference/glossary/#entree)**, réunissez ses blocs dans un dossier. Le dossier qui regroupe les entrées forme une **[collection](/fr/reference/glossary/#collection)**.

<dl class="structure">
  <div><dt>Ma collection</dt><dd>Dans <code>mon-site</code>, créez ce dossier à côté de <code>index</code>.</dd></div>
  <div><dt>01 Mon entrée</dt><dd>Dans <code>Ma collection</code>, créez le dossier de l’entrée.</dd></div>
  <div><dt>01 Texte.md</dt><dd>Dans <code>01 Mon entrée</code>, créez ce fichier et copiez-y le texte ci-dessous.</dd></div>
</dl>

**`Ma collection/01 Mon entrée/01 Texte.md`**

```md
Pour modifier ce texte, ouvrez le fichier 01 Texte.md.

## Mon intertitre

Pour écrire **en gras**, ajoutez deux astérisques de chaque côté du texte.
```

Les deux paragraphes et l’intertitre forment un seul bloc. En [Markdown](/fr/features/augmented-markdown/#ecrire-du-texte), `##` introduit un titre de deuxième niveau. Pour le titre principal de la page, on utilisera le nom du dossier de l’entrée.

Vous choisissez les noms de vos collections, de vos entrées et de vos blocs. Les numéros permettent de les mettre dans l’ordre que vous voulez. Ici, gardez les noms de l’exemple pour retrouver les mêmes adresses.

## Une entrée et deux index

Avec ces deux fichiers de texte, vous allez obtenir trois [pages](/fr/reference/glossary/#page). webette crée automatiquement un **[index](/fr/reference/glossary/#index)** pour le site et un pour la collection.

<figure class="walk visit">
  <ol>
    <li><b>Mon site</b>L’accueil affichera votre phrase de bienvenue et un lien vers la collection.<small>Index du site</small></li>
    <li><b>Ma collection</b>La liste des entrées contiendra un lien vers Mon entrée.<small>Index de la collection</small></li>
    <li><b>Mon entrée</b>Sous le titre, vous retrouverez le texte de 01 Texte.md.<small>Page de l’entrée</small></li>
  </ol>
</figure>

Pour l’instant, vous avez écrit le contenu du site. Il reste à indiquer à webette comment en faire des pages HTML.
