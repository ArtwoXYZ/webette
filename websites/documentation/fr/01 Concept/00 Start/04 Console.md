## Ouvrir la cartouche du manuel

Une **[cartouche](/fr/reference/glossary/#cartouche)** est un fichier ZIP qui contient un site web complet. Celle du manuel vous servira pour les cinq leçons. Vous pourrez tout modifier dans votre copie du site.

1. [Installez l’application webette](/fr/features/console/#installer-webette-nightly) et ouvrez-la. Si l’écran de la console est éteint, cliquez sur le bouton rouge en haut à droite.
2. Téléchargez [la cartouche Mon site (ZIP)](/assets/downloads/mon-site.zip). Gardez le fichier ZIP tel quel.
3. Dans la console, choisissez **Dossier → Insérer une cartouche…**. Sélectionnez le ZIP, puis cliquez sur **Insérer**.

![La cartouche Mon site dans la console webette. Le bouton Insérer est en bas à droite.](block: 02 Insert.jpg)

Nommez le nouveau dossier `mon-site`, cliquez sur **Choisir l’emplacement…** et choisissez où le créer sur votre ordinateur. C’est votre **[dossier du site](/fr/reference/glossary/#dossier-du-site)**.

> [!NOTE]
> Les exemples reprennent les noms de la cartouche française. Si vous avez téléchargé la version anglaise, vous trouverez `My collection` à la place de `Ma collection`.

## Afficher le site

Cliquez sur **Test** en bas à gauche. Quand le bouton indique **Stop**, cliquez sur **Site web**. L’[aperçu](/fr/reference/glossary/#apercu) s’ouvre dans votre navigateur. Vous êtes sur la page d’accueil.

Suivez le lien **Ma collection**, puis **Mon entrée**.

<figure class="walk visit">
  <ol>
    <li><b>Mon site</b>Accueil du site<small>Bienvenue sur mon site.</small></li>
    <li><b>Ma collection</b>Index de la collection<small>Un lien par entrée</small></li>
    <li><b>Mon entrée</b>Page de l’entrée<small>Le texte de 01 Texte.md</small></li>
  </ol>
  <figcaption>Avec une seule entrée, vous venez de parcourir trois pages.</figcaption>
</figure>

La page qui liste les entrées d’une collection s’appelle son **[index](/fr/reference/glossary/#index)**. La page d’accueil est l’index du site. Vous pouvez aussi ajouter des blocs à ces deux index.

## Changer une phrase

Cliquez sur **Mon site** en haut de la page pour revenir à l’accueil. La phrase « Bienvenue sur mon site. » vient d’un bloc de texte de cet index.

1. Laissez **Test** en marche et cliquez sur **Dossier** dans la console. Le dossier `mon-site` s’ouvre sur votre ordinateur.
2. Ouvrez le dossier `index`. C’est dans ce dossier que webette cherche les blocs de l’accueil. Ouvrez `01 Accueil.md` dans un éditeur de texte.
3. Remplacez la phrase de bienvenue par la vôtre ou par celle qui suit. Enregistrez le fichier.

```md
Bienvenue sur mon premier site avec webette !
```

<figure class="example">
  <div class="files"><b>index</b><span>01 Accueil.md</span></div>
  <div class="paper"><b>Mon site</b><span>Bienvenue sur mon premier site avec webette !</span><span class="sample-link">Ma collection</span></div>
  <figcaption>La nouvelle phrase s’affiche dès que vous enregistrez le fichier. Le titre et le lien vers la collection restent en place.</figcaption>
</figure>

Et pour modifier le texte de **Mon entrée** ? Ouvrez `Ma collection`, puis `01 Mon entrée`. Vous y retrouverez le fichier `01 Texte.md`.

Si l’ancienne phrase reste à l’écran, [vérifiez quel fichier est ouvert](/fr/features/troubleshooting/#la-page-ne-change-pas).

## Reprendre demain

Vous pouvez laisser **Test** en marche pour la suite ou cliquer sur **Stop** pour arrêter l’aperçu. Vos modifications restent dans `mon-site`.

Pour continuer plus tard, choisissez **Dossier → Dossiers récents → mon-site**, puis **Test**. Si vous insérez à nouveau la cartouche, webette crée une autre copie du site.
