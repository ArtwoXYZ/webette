# Tester un brouillon et générer le site

Vous aimeriez mettre votre site en ligne, mais vous n’avez pas fini d’écrire **Mon autre entrée**. Vous pouvez garder cette [entrée](/fr/reference/glossary/#entree) en **[brouillon](/fr/reference/glossary/#brouillon)** et publier le reste du site.

## Tester un brouillon

Dans `Ma collection`, ouvrez le dossier `02 Mon autre entrée`. À côté de `01 Texte.md` et de `description.webt`, créez un fichier nommé `draft.webt`. Vous pouvez le laisser vide. Sa présence suffit pour indiquer à webette que l’entrée est en brouillon.

> [!WARNING]
> Si votre éditeur a appelé le fichier `draft.webt.txt`, retirez le `.txt` à la fin. Sinon, webette publiera l’entrée avec les autres.

Dans l’aperçu, ouvrez **Ma collection**. Vous voyez toujours les deux entrées ! Par défaut, **Test** [affiche aussi les brouillons](/fr/reference/site-settings/#apercu). Vous pouvez donc continuer à écrire et voir vos changements en direct.

## Vérifier les fichiers générés

Dans la console, cliquez sur **Stop**, puis sur **Générer**. webette crée sur votre ordinateur les fichiers que vous pourrez envoyer à votre hébergeur.

![La console webette indique « 4 pages » et « 1 brouillon non inclus ».](block: 02 Generation.jpg)

Les **4 pages** sont la page d’accueil, **Contact**, l’index de **Ma collection** et **Mon entrée**. Le **brouillon non inclus**, c’est **Mon autre entrée**.

Cliquez sur **Ouvrir le dossier**. Vous êtes dans `_public`. Ouvrez `contact`. Le fichier `index.html` contient la page **Contact** avec les deux blocs de texte que vous avez écrits.

Quand quelqu’un visitera cette page, votre serveur web lui enverra ce fichier déjà prêt. C’est le principe d’un **site web statique**.

## Quel dossier garder ?

Gardez et sauvegardez tout le dossier `mon-site`. C’est là que vous modifierez vos textes, vos images et votre thème.

Vous pouvez relancer **Test** autant de fois que vous voulez. Même si vous voyez votre brouillon dans l’aperçu, les fichiers de `_public` restent tels quels. Pour les mettre à jour, cliquez de nouveau sur **Générer**.

Laissez `draft.webt` en place. Dans la [dernière leçon](/fr/cookbook/publish-a-folder/), vous allez mettre le site en ligne sans le brouillon.
