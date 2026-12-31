Vous allez ouvrir ce site dans la **console**, l’application de bureau de webette, puis modifier le texte de l’accueil.

## Ouvrir la cartouche du manuel

1. [Installez Webette Nightly](/fr/features/console/#installer-webette-nightly) ou ouvrez la console et choisissez **Réglages → Mises à jour** pour la mettre à jour.
2. Téléchargez [Mon site (ZIP)](/assets/downloads/mon-site.zip). Gardez le ZIP tel quel. C’est une **[cartouche](/fr/reference/glossary/#cartouche)**, un site complet que webette va copier dans un nouveau dossier.
3. Si l’écran est éteint, cliquez sur le bouton rouge en haut à droite. Dans **Dossier → Insérer une cartouche…**, sélectionnez le ZIP. Quand vous voyez **Mon site**, cliquez sur **Insérer**.
4. Nommez le dossier `mon-site`. Cliquez sur **Choisir l’emplacement…** et sélectionnez un endroit où vous saurez le retrouver, par exemple Documents.

![La cartouche Mon site et le bouton Insérer, en bas à droite.](block: 02 Insert.jpg)

Le dossier `mon-site` est votre **dossier du site**. Vous pouvez ranger le ZIP.

## Afficher le site

1. Cliquez sur **Test** en bas à gauche. Quand le bouton indique **Stop**, cliquez sur **Site web**. Le navigateur ouvre l’accueil, aussi appelé **index du site**.
2. Cliquez sur **Ma collection**. Vous êtes sur l’**index de la collection**, la page qui liste ses entrées.
3. Ouvrez **Mon entrée**. Vous voyez le titre de l’entrée et son bloc de texte sur les semis. Cliquez sur **Mon site** pour revenir à l’accueil.

Pour l’instant, cet [aperçu](/fr/reference/glossary/#apercu) est visible seulement sur votre ordinateur.

## Changer une phrase

L’accueil peut lui aussi contenir des blocs. Vous allez modifier celui qui affiche « Bienvenue sur mon site. ».

1. Laissez le test tourner. Cliquez sur **Dossier** dans la console.
2. Dans `index`, ouvrez le bloc `01 Accueil.md` avec un éditeur de texte brut, par exemple le Bloc-notes ou TextEdit en mode texte.
3. Remplacez la phrase par celle-ci et enregistrez le fichier.

```md
Cette année, je fais pousser des tomates sur mon balcon.
```

Revenez au navigateur. La nouvelle phrase doit déjà apparaître. Le titre **Mon site** vient des [informations du site](/fr/reference/site-settings/#titre-et-adresse), vous pouvez donc changer le texte sans toucher au titre.

> [!TIP]
> Si l’ancienne phrase est toujours là, vérifiez que vous avez modifié `mon-site/index/01 Accueil.md`. [Vérifier l’aperçu](/fr/features/troubleshooting/#la-page-ne-change-pas).

## Reprendre demain

Cliquez sur **Stop** quand vous avez fini. Au prochain lancement, retrouvez `mon-site` dans **Dossier → Dossiers récents** ou **Dossier → Choisir un dossier…**. Insérer à nouveau le ZIP créerait une autre copie.

Gardez le dossier pour [créer une entrée qui apparaîtra dans le menu](/fr/concept/everything-is-a-folder/#creer-ma-page).
