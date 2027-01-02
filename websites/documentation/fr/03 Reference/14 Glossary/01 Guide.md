# Lexique de webette

## Contenu du site

### webette

Générateur de sites web statiques à partir de dossiers. La [console](#console) et la [CLI](#cli) utilisent le même [moteur](#moteur).

### Dossier du site

Dossier qui réunit le [contenu du site](/fr/features/site-folders/), le thème et le fichier de configuration `webette.config.ts`.

### Collection

Dossier qui regroupe des [entrées](#entree). Une collection peut contenir d’autres collections.

### Entrée

Ensemble de [blocs](#bloc) réunis dans un dossier. Une entrée peut se trouver dans une collection ou directement dans le dossier du site.

### Bloc

Élément d’une entrée ou d’un index. Un fichier `.md` est un bloc de texte, même s’il contient plusieurs paragraphes. Une [image](/fr/features/images/) est un autre bloc.

### Index

Page d’accueil du site ou page qui présente une collection. Le dossier [`index`](/fr/features/navigation-and-indexes/) permet d’y ajouter des blocs.

### Page

Résultat affiché dans le navigateur à une adresse donnée. Une page peut présenter une entrée, plusieurs entrées ou un index.

### Markdown

[Syntaxe de mise en forme du texte](/fr/features/augmented-markdown/). `**en gras**` donne **en gras**.

### Fichier .webt

Fichier dont le [nom indique le rôle](/fr/reference/webette-files/). `name.webt` définit un titre. La seule présence de `draft.webt` marque un brouillon.

### Brouillon

Entrée marquée [`draft.webt`](/fr/reference/webette-files/#draft-webt), visible avec **Test** et exclue du site généré.

### Non listé

Une entrée ou une collection marquée [`unlisted.webt`](/fr/reference/webette-files/#unlisted-webt) disparaît des listes automatiques. Chaque [entrée reste accessible par son adresse](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse). L’index d’une collection non listée affiche la page d’accès refusé.

### Tag

[Mot-clé](/fr/features/tags-and-dates/) qui regroupe des entrées par sujet, même entre collections.

## Noms et adresses

### Chemin

Emplacement d’un fichier ou d’un dossier. `Infos/01 Horaires/01 Texte.md` part du dossier du site.

### Slug

[Forme du nom](/fr/reference/names-and-addresses/#calcul-du-slug) utilisée dans l’adresse. `01 Horaires` donne `horaires`.

### Route

Chemin d’une page ou d’un média depuis la racine du site web, par exemple `/infos/horaires/`. Sur la page d’une entrée, [`{{entry.route}}`](/fr/reference/handlebars/) donne ce chemin.

## Thèmes et templates

### Thème

Fichiers qui définissent la présentation du site, dont les [templates](/fr/features/templates-and-layouts/), les styles et les polices.

### Template

Fichier `.hbs` qui décrit comment afficher les données du site en HTML.

### Handlebars

[Langage des templates](/fr/reference/handlebars/). Les expressions s’écrivent entre accolades, par exemple `{{site.title}}`.

### Contexte

Données disponibles dans un [template](/fr/reference/template-context/) ou un [hook](/fr/reference/write-a-plugin/). Dans `{{#each entries}}`, `this` désigne l’entrée en cours.

### Helper

Fonction appelée dans un template. [`{{displayName entry}}`](/fr/reference/template-helpers/) donne le titre affiché de l’entrée.

### Wrapper

[Template commun aux pages](/fr/reference/template-context/#wrapper). Il contient la structure HTML et insère le layout de la page.

### Layout

Template qui organise le contenu d’une page. La [configuration](/fr/reference/template-context/#choix-du-layout) associe chaque type de page à un layout.

### Partial

Template qu’on insère dans un autre. `{{> blocks}}` appelle `partial/blocks.hbs`. webette enregistre aussi les layouts comme des partials.

### Asset

Ressource utilisée par le site. Une police peut appartenir au [thème](/fr/themes/theme-assets/), une photo de couverture à une [collection](/fr/features/collection-assets/).

## Le site en local et en ligne

### Console

[Application de bureau de webette](/fr/features/console/) pour ouvrir, tester, générer et publier un site.

### Moteur

Partie de webette qui lit les dossiers, prépare les données et génère les fichiers du site.

### CLI

[Interface en ligne de commande](/fr/reference/command-line/) pour lancer le moteur depuis un terminal.

### Configuration du site

Réglages propres à un site. [`webette.config.ts`](/fr/reference/site-configuration/) fixe les valeurs de départ. La console enregistre vos choix dans [`webette.settings.json`](/fr/reference/site-settings/).

### Aperçu

Version temporaire du site, actualisée à chaque enregistrement. **Test** laisse la dernière génération intacte.

### Build

Génération des fichiers du site web. [**Générer**](/fr/cookbook/publishing/) les écrit dans `_public` par défaut.

### Publication

Mise en ligne des fichiers de la dernière génération, [manuellement ou avec **Publier**](/fr/cookbook/publishing/).

### SFTP

Protocole de transfert de fichiers par SSH utilisé par la console pour [publier le site](/fr/cookbook/publishing/#publier-par-sftp).

## Plugins et cartouches

### Modèle de données

Ensemble des collections, entrées, index et blocs que webette utilise pour créer le site. Le [modèle local](/fr/reference/model-and-history/) est enregistré dans `.webette/build/model`.

### Modèle public

Données des pages listées, dont les titres, les tags et les noms des médias. Les plugins y ont accès. Le partage les rend accessibles aux visiteurs dans [`webette.json`](/fr/reference/model-and-history/#le-modele-public).

### Plugin

[Module](/fr/features/plugins/) qui ajoute une fonction à webette, par exemple la création d’un flux RSS.

### Hook

Fonction d’un plugin que webette appelle à un [moment précis de la génération](/fr/reference/write-a-plugin/#ordre-des-hooks).

### Cartouche

[Fichier ZIP](/fr/reference/cartridge-format/) qui contient un site complet, son thème, sa configuration et ses éventuels plugins. À l’insertion, la console permet d’en créer une copie modifiable.

### Manifeste

Fichier [`_starter/manifest.json`](/fr/reference/cartridge-format/#manifeste) qui décrit la cartouche, son étiquette et les plugins inclus.
