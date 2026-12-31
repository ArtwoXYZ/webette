# Lexique de webette

Dans le manuel, les mots soulignés en pointillé mènent à leur définition. Pour reprendre votre lecture au même endroit, utilisez le bouton de retour du navigateur.

## Contenu du site

### webette

Un outil qui lit les dossiers d’un site et en génère les pages HTML. La [console webette](#console) et la [CLI](#cli) utilisent le même [moteur](#moteur). Une fois les pages en ligne, les visiteurs peuvent les lire sans installer webette.

### Dossier du site

Le dossier qui contient tout ce qu’il faut pour refaire votre site. Dans le cours, c’est `mon-site`. Vous y trouverez `webette.config.ts`, les contenus et le thème. [Repérer le dossier à conserver](/fr/concept/build-and-test/#quel-dossier-garder).

### Collection

Un ensemble d’entrées réunies dans un dossier. Dans un portfolio, on peut regrouper les réalisations dans `Projets`. Dans le cours, on a choisi le nom `Ma collection`. [Voir les dossiers de l’exemple](/fr/concept/start/#comment-webette-lit-vos-dossiers).

### Entrée

Un contenu à part entière, par exemple un projet, un article ou une fiche de contact. Son dossier rassemble ses blocs. Une entrée peut aussi [exister hors d’une collection](/fr/concept/everything-is-a-folder/#creer-ma-page).

### Bloc

Un élément que vous assemblez avec d’autres pour composer une entrée ou enrichir un index. Un fichier `01 Texte.md` et une photo `02 Photo.jpg` donnent deux blocs. Les paragraphes et les intertitres du texte font tous partie du premier bloc. [Suivre un bloc jusqu’au HTML](/fr/concept/the-webette-model/#suivre-un-bloc).

### Index

La vue d’ensemble du site ou d’une collection. Par défaut, webette crée ces index automatiquement. Un dossier `index` permet d’y [ajouter vos propres blocs](/fr/features/navigation-and-indexes/#presenter-une-collection).

### Page

Ce qui s’ouvre à une adresse dans le navigateur. La page peut présenter une entrée ou un index. Dans le premier site, [une entrée et deux index](/fr/developers/first-site/#une-entree-et-deux-index) donnent trois pages HTML.

### Markdown

Une façon de mettre en forme du texte avec des signes ordinaires. Dans `01 Texte.md`, écrivez `**trois pots**` pour afficher **trois pots**. [Écrire un premier bloc](/fr/features/augmented-markdown/#ecrire-du-texte).

### Fichier .webt

Un fichier qui donne une indication à webette. [Chaque fichier .webt](/fr/reference/webette-files/) a son rôle. Par exemple, [`name.webt`](/fr/features/names-and-descriptions/#changer-le-titre) définit le titre affiché. D’autres fichiers comme [`draft.webt`](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon) agissent par leur seule présence.

### Brouillon

Une entrée que vous pouvez relire dans l’aperçu et qui sera absente de la prochaine copie à publier. [Placez `draft.webt` dans l’entrée](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon). Une cartouche peut encore transmettre ses fichiers.

### Non listé

Une entrée non listée garde sa page publique. Son lien disparaît des listes automatiques. [Voir l’effet de `unlisted.webt`](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) sur une entrée ou une collection.

### Tag

Un mot qui permet de retrouver des entrées sur un même sujet. Par exemple, deux entrées de collections différentes peuvent porter le tag `semis`. [Associer un tag à une entrée](/fr/features/tags-and-dates/#associer-un-tag-a-une-entree).

## Noms et adresses

### Chemin

L’emplacement d’un fichier ou d’un dossier. Dans le cours, `Ma collection/01 Mon entrée/01 Texte.md` se lit à partir du dossier du site. [Distinguer deux blocs du même nom](/fr/concept/everything-is-a-folder/#deux-blocs-du-meme-nom).

### Slug

La forme courte d’un nom utilisée dans une adresse. Pour `01 Mon entrée`, webette obtient `mon-entree`. [Voir les règles de calcul](/fr/reference/names-and-addresses/#calcul-du-slug).

### Route

Le chemin public depuis la racine du site. La route de **Mon entrée** est `/ma-collection/mon-entree/`. Utilisez le [champ `route`](/fr/reference/names-and-addresses/#champs-a-utiliser) pour écrire un lien dans un template.

## Thèmes et templates

### Thème

L’ensemble des fichiers qui donnent au site sa présentation. Dans le cours, le thème réunit les templates, le CSS et les autres ressources sous `_templates`. [Modifier un thème](/fr/features/templates-and-layouts/#trouver-le-bon-template).

### Template

Un fichier qui décrit comment afficher des données. Dans le cours, `entry.hbs` indique où mettre le titre et les blocs de chaque entrée. [Lire une ligne de template](/fr/developers/first-site/#lire-une-ligne-de-handlebars).

### Handlebars

Le langage des templates `.hbs`. Il interprète les expressions entre accolades, par exemple `{{site.title}}`. [Lire les notations de Handlebars](/fr/reference/handlebars/).

### Contexte

Les données disponibles à un moment donné.

Dans un [template](/fr/reference/template-context/#contexte-commun), la boucle `{{#each entries}}` reçoit une liste. À l’intérieur, `this` désigne une seule entrée.

Dans un [hook de plugin](/fr/concept/the-webette-model/#du-plugin-a-la-page), l’objet `ctx` décrit la génération en cours.

### Helper

Une fonction qu’on appelle dans un template. Handlebars fournit `each` pour parcourir une liste. webette ajoute notamment [`displayName`](/fr/reference/template-helpers/#noms-et-valeurs) pour obtenir un titre.

### Wrapper

Le template qui entoure le contenu de chaque page. Dans le [wrapper du cours](/fr/developers/first-site/#ecrire-le-html-commun), le lien vers l’accueil reste en place quand le contenu de `<main>` change.

### Layout

Le template qui organise le contenu d’un type de page. Dans notre thème, `index.hbs` affiche les index et `entry.hbs` une entrée. La configuration [associe les layouts aux pages](/fr/reference/template-context/#choix-du-layout).

### Partial

Un template que l’on peut insérer dans un autre. Par exemple, `{{> blocks}}` insère `partial/blocks.hbs` aux deux endroits où le thème du cours affiche les blocs.

webette enregistre aussi les layouts comme des partials. Le wrapper peut ainsi [insérer le layout choisi pour la page](/fr/reference/handlebars/#choisir-le-partial-selon-la-page).

### Asset

Une ressource dont le thème a besoin, par exemple une police, une image ou un fichier CSS. Dans le cours, `{{asset 'style.css'}}` donne l’adresse `/assets/style.css`. [Configurer les chemins des assets](/fr/reference/site-configuration/#templates-et-assets).

On parle aussi des **assets d’une collection**. Sa photo de couverture, par exemple, se range dans le dossier `_assets` de la collection. Le thème la [retrouve dans `collection.assets`](/fr/features/collection-assets/#preparer-le-dossier).

## Le site en local et en ligne

### Console

La **console webette** est l’application de bureau où vous ouvrez un site pour le tester, le générer ou le publier. Les commandes de la CLI, elles, se saisissent dans un terminal. [Ouvrir un site dans l’application](/fr/features/console/#ouvrir-un-site).

### Moteur

La partie de webette qui lit le dossier du site, prépare les données et génère les fichiers. L’application et la [ligne de commande](/fr/reference/command-line/) utilisent le même moteur.

### CLI

L’interface en ligne de commande. Depuis un terminal, la commande [`serve`](/fr/reference/command-line/#lancer-un-apercu) lance un aperçu, comme le bouton **Test** de l’application.

### Configuration du site

Les réglages propres à un site. L’auteur les écrit dans [`webette.config.ts`](/fr/reference/site-configuration/#fichier-minimal). L’application enregistre [vos choix](/fr/reference/site-settings/#ou-sont-enregistres-mes-choix) dans `webette.settings.json`.

### Aperçu

La version du site que vous consultez sur votre ordinateur avec **Test**. Vous pouvez y [relire un brouillon](/fr/concept/build-and-test/#tester-un-brouillon) avant publication.

### Build

La génération des fichiers du site. Dans le cours, **Générer** écrit le résultat dans `_public`. [Vérifier le résultat](/fr/concept/build-and-test/#verifier-les-fichiers-generes).

### Publication

L’envoi des fichiers destinés aux visiteurs chez votre hébergeur. Vous pouvez [préparer une copie](/fr/cookbook/publish-a-folder/#preparer-une-copie) ou publier directement depuis l’application.

### SFTP

Un protocole de transfert de fichiers par SSH. L’application l’utilise pour [publier sur un serveur configuré](/fr/cookbook/publish-a-folder/#publier-par-sftp).

## Plugins et cartouches

### Modèle de données

La description du site que le moteur construit à partir des dossiers. Elle rassemble les collections, les entrées, les index et leurs blocs. [Examiner les fichiers JSON](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index).

### Plugin

Un module de code qui ajoute une fonction à webette. Le [plugin du cours](/fr/developers/plugin/#calculer-la-duree) calcule le temps de lecture de chaque entrée.

### Hook

Une fonction de plugin que webette appelle à un moment précis du build. Par exemple, [`transformEntry`](/fr/reference/write-a-plugin/#transformentry) permet d’ajouter une donnée à l’entrée avant que le template la lise.

### Cartouche

Un site complet distribué sous forme de ZIP. L’archive réunit les contenus, le thème, la configuration et les éventuels plugins du site. [Ouvrir une cartouche](/fr/concept/learn-more/#inserer-le-zip) ou [créer la vôtre](/fr/developers/cartridge/#preparer-le-dossier).

### Manifeste

Le fichier `_starter/manifest.json` qui présente la cartouche à l’application. Il indique notamment son nom, son étiquette et les plugins inclus. [Consulter les champs du manifeste](/fr/reference/cartridge-format/#manifeste).
