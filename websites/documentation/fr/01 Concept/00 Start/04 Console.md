## Ouvrir la cartouche du manuel

Pour ces cinq leçons, utilisez **Mon site**. C’est une [cartouche](/fr/reference/glossary/#cartouche), un site complet que vous pouvez modifier. Vous garderez votre copie d’une leçon à l’autre.

Si vous découvrez webette, commencez par [installer l’application](/fr/features/console/#installer-webette-nightly).

1. Ouvrez Webette Nightly. Sa fenêtre ressemble à une petite console de jeu. C’est la **console webette**. Si l’écran est éteint, cliquez sur le bouton rouge en haut à droite.
2. Téléchargez [Mon site (ZIP)](/assets/downloads/mon-site.zip). Dans l’application, choisissez **Dossier → Insérer une cartouche…** et sélectionnez le ZIP tel quel.
3. Quand la cartouche **Mon site** apparaît, cliquez sur **Insérer**.

![La cartouche Mon site dans la console webette. Le bouton Insérer est en bas à droite.](block: 02 Insert.jpg)

Donnez à votre copie le nom `mon-site`, puis cliquez sur **Choisir l’emplacement…**. C’est dans ce [dossier du site](/fr/reference/glossary/#dossier-du-site) que vous ferez toutes les modifications.

> [!NOTE]
> Si vous changez la langue du manuel, gardez les noms du ZIP que vous avez choisi. Le dossier `Ma collection` du site français s’appelle `My collection` dans le site anglais.

## Afficher le site

Cliquez sur **Test** en bas à gauche. Quand le bouton indique **Stop**, cliquez sur **Site web**. L’[aperçu](/fr/reference/glossary/#apercu) s’ouvre dans votre navigateur. L’aperçu de la console est local. Vous pouvez essayer vos changements avant de les publier.

<figure class="walk visit">
  <ol>
    <li><b>Mon site</b>Accueil<small>Bienvenue sur mon site.</small></li>
    <li><b>Ma collection</b>Index de la collection<small>Un lien par entrée</small></li>
    <li><b>Mon entrée</b>Page de l’entrée<small>Le texte sur les semis</small></li>
  </ol>
  <figcaption>Depuis l’accueil, suivez le lien « Ma collection », puis « Mon entrée ».</figcaption>
</figure>

La page qui liste les entrées s’appelle l’**[index](/fr/reference/glossary/#index) de la collection**. L’accueil joue le même rôle pour le site entier.

## Changer une phrase

Cliquez sur **Mon site** pour revenir à l’accueil. D’où vient « Bienvenue sur mon site. » ? C’est un bloc de texte de l’index du site.

Pendant **Test**, le bouton **Dossier** ouvre directement les fichiers du site. Cliquez dessus, puis ouvrez `index`. Dans un éditeur de texte, remplacez la phrase de `01 Accueil.md` par celle-ci et enregistrez.

```md
Cette année, je fais pousser des tomates sur mon balcon.
```

<figure class="example">
  <div class="files"><b>index</b><span>01 Accueil.md</span></div>
  <div class="paper"><b>Mon site</b><span>Cette année, je fais pousser des tomates sur mon balcon.</span><span class="sample-link">Ma collection</span></div>
  <figcaption>Le contenu du bloc a changé. Le titre du site et le lien vers la collection sont restés en place.</figcaption>
</figure>

Si l’ancienne phrase est toujours là, consultez [L’aperçu ne change pas](/fr/features/troubleshooting/#la-page-ne-change-pas).

## Reprendre demain

**Stop** arrête l’aperçu. Pour retrouver votre travail plus tard, choisissez **Dossier → Dossiers récents → mon-site**, puis **Test**. Chaque insertion du ZIP crée une nouvelle copie.
