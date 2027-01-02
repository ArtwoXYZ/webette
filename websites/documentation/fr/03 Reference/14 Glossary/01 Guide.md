# Lexique de webette

Dans le manuel, les mots soulignés en pointillé mènent à leur définition. Pour reprendre votre lecture au même endroit, utilisez le bouton de retour du navigateur.

## Contenu du site

### webette

webette crée des sites web statiques à partir de vos dossiers. La [console webette](#console) et la [ligne de commande](#cli) utilisent le même [moteur](#moteur) pour préparer les fichiers HTML. Vos visiteurs peuvent ensuite ouvrir les pages dans leur navigateur.

### Dossier du site

Le dossier qui contient votre site web. Dans le manuel, il s’appelle `mon-site`. Il regroupe vos dossiers de contenu, votre thème et le fichier de configuration `webette.config.ts`. [Repérer le dossier à conserver](/fr/concept/build-and-test/#quel-dossier-garder).

### Collection

Un dossier qui regroupe des entrées. Il peut aussi contenir d’autres collections. Vous choisissez son nom. Dans le manuel, `Ma collection` contient l’entrée `01 Mon entrée`. [Voir les dossiers de l’exemple](/fr/concept/start/#comment-webette-lit-vos-dossiers).

### Entrée

Des blocs réunis dans un même dossier. Une entrée peut faire partie d’une collection ou se trouver [directement dans le dossier du site](/fr/concept/everything-is-a-folder/#creer-une-page-de-contact). Dans un blog, chaque article peut être une entrée. Dans un portfolio, chaque projet peut être une entrée.

### Bloc

Un élément qui compose une entrée ou un index. Le fichier `01 Texte.md` est un bloc de texte, même s’il contient plusieurs paragraphes. Ajoutez [l’image `02 Le salon jaune.webp`](/fr/cookbook/write-a-first-post/#ajouter-une-image) à côté et vous aurez deux blocs. [Suivre un bloc jusqu’au HTML](/fr/concept/the-webette-model/#suivre-un-bloc).

### Index

L’index du site est sa page d’accueil. Celui d’une collection présente la liste de ses entrées. Par défaut, webette crée ces deux types d’index automatiquement. Le nom de dossier `index` est réservé pour y [ajouter des blocs](/fr/features/navigation-and-indexes/#presenter-une-collection).

### Page

Le résultat que vous voyez dans le navigateur à une adresse donnée. Une page peut afficher une entrée, plusieurs entrées ou un index. Dans **Mon site**, [une entrée et deux index](/fr/developers/first-site/#une-entree-et-deux-index) donnent trois pages HTML.

### Markdown

Une façon de mettre en forme du texte directement dans un fichier. Dans `01 Texte.md`, écrivez `**en gras**` pour afficher **en gras**. [Écrire un premier bloc](/fr/features/augmented-markdown/#ecrire-du-texte).

### Fichier .webt

Un fichier dont [le nom indique le rôle](/fr/reference/webette-files/) à webette. Par exemple, [`name.webt`](/fr/features/names-and-descriptions/#changer-le-titre) définit le titre affiché. D’autres fichiers comme [`draft.webt`](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon) agissent par leur seule présence.

### Brouillon

Une entrée que vous pouvez relire avec **Test** et que webette écarte quand vous cliquez sur **Générer**. Pour la garder en brouillon, [ajoutez `draft.webt` dans son dossier](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon). Si vous partagez le dossier du site dans une cartouche, ses fichiers y restent.

### Non listé

La page d’une entrée non listée reste accessible à toute personne qui connaît son adresse. Son lien disparaît des listes automatiques. [Voir l’effet de `unlisted.webt`](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) sur une entrée ou une collection.

### Tag

Un mot-clé qui permet de regrouper des entrées par sujet. Deux entrées de collections différentes peuvent porter le même tag, par exemple `texte`. [Associer un tag à une entrée](/fr/features/tags-and-dates/#associer-un-tag-a-une-entree).

## Noms et adresses

### Chemin

L’emplacement d’un fichier ou d’un dossier. Dans le cours, `Ma collection/01 Mon entrée/01 Texte.md` se lit à partir du dossier du site. [Distinguer deux blocs du même nom](/fr/concept/everything-is-a-folder/#deux-blocs-du-meme-nom).

### Slug

La forme courte d’un nom utilisée dans une adresse. Pour `01 Mon entrée`, webette obtient `mon-entree`. [Voir les règles de calcul](/fr/reference/names-and-addresses/#calcul-du-slug).

### Route

La partie de l’adresse d’une page ou d’un média qui suit le nom de domaine. La route de **Mon entrée** est `/ma-collection/mon-entree/`. Utilisez le [champ `route`](/fr/reference/names-and-addresses/#champs-a-utiliser) pour écrire un lien dans un template.

## Thèmes et templates

### Thème

L’ensemble des fichiers qui donnent au site sa présentation. Dans le cours, le thème réunit les templates, le CSS et les autres ressources sous `_templates`. [Modifier un thème](/fr/features/templates-and-layouts/#trouver-le-bon-template).

### Template

Un fichier qui décrit comment afficher les données du site en HTML. Dans **Mon site**, `entry.hbs` indique où placer le titre et les blocs de chaque entrée. [Lire une ligne de template](/fr/developers/first-site/#lire-une-ligne-de-handlebars).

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

La mise en ligne du site. Une fois les fichiers générés, [envoyez le contenu de `_public`](/fr/cookbook/publish-a-folder/#envoyer-les-fichiers-a-un-hebergeur) à votre hébergeur ou utilisez le bouton [**Publier**](/fr/cookbook/publish-a-folder/#publier-par-sftp) pour les envoyer par SFTP.

### SFTP

Un protocole de transfert de fichiers par SSH. L’application l’utilise pour [publier sur un serveur configuré](/fr/cookbook/publish-a-folder/#publier-par-sftp).

## Plugins et cartouches

### Modèle de données

Pour créer les pages de votre site, webette rassemble vos collections, vos entrées, vos index et leurs blocs dans un modèle de données. Après **Générer**, vous pouvez [consulter ce modèle](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index) dans `.webette/build/model`.

### Modèle public

Les données du site que webette réunit pour les plugins et les thèmes, par exemple les titres, les tags et les noms des médias. Si vous [activez le partage](/fr/reference/site-settings/#recherche-et-filtres), vos visiteurs peuvent les lire dans le fichier [`webette.json`](/fr/reference/model-and-history/#le-modele-public).

### Plugin

Un module de code qui ajoute une fonction à webette. Le [plugin du cours](/fr/developers/plugin/#calculer-la-duree) calcule le temps de lecture de chaque entrée.

### Hook

Une fonction de plugin que webette appelle à un moment précis de la génération du site. Par exemple, [`transformEntry`](/fr/reference/write-a-plugin/#transformentry) permet d’ajouter une donnée à l’entrée avant que le template la lise.

### Cartouche

Un fichier ZIP contenant un site web complet, avec son contenu, son thème, sa configuration et ses éventuels plugins. Quand vous insérez la cartouche dans la console, webette crée une copie du site que vous pouvez modifier. [Ouvrir une cartouche](/fr/concept/learn-more/#inserer-le-zip) ou [créer la vôtre](/fr/developers/cartridge/#preparer-le-dossier).

### Manifeste

Le fichier `_starter/manifest.json` qui présente la cartouche à l’application. Il indique notamment son nom, son étiquette et les plugins inclus. [Consulter les champs du manifeste](/fr/reference/cartridge-format/#manifeste).
