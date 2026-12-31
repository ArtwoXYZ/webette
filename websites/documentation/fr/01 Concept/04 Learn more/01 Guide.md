# Partir d’une cartouche

Une **[cartouche](/fr/reference/glossary/#cartouche)** est un site complet dans un ZIP. Elle réunit les fichiers à modifier, le [thème](/fr/reference/glossary/#theme) et, selon le site, ses plugins et son guide.

Après insertion, vous travaillez dans votre propre dossier. Vous pouvez repartir du même ZIP pour créer un autre site.

## Choisir une cartouche

Dans le [catalogue](https://hub.webette.org/fr/), chaque cartouche présente un site que vous pourrez adapter. Le choix dépend surtout de ce qu’une entrée représente pour vous. Un projet, une leçon ou une note se parcourent différemment.

| Ce que vous voulez faire | Point de départ |
| --- | --- |
| Présenter des projets en plein écran | [Portfolio](https://hub.webette.org/fr/starters/portfolio/) · [Voir Mica](https://hub.webette.org/assets/portfolio/) puis [ajouter vos images](/fr/cookbook/customize-a-portfolio/). |
| Raconter une histoire à choix | [Jeu narratif](https://hub.webette.org/fr/starters/game/) · [Jouer à La Ligne de nuit](https://hub.webette.org/assets/game/) puis [écrire une scène](/fr/cookbook/write-a-visual-novel/). |
| Publier des notes au fil du temps | [Blog](https://hub.webette.org/fr/starters/blog/) · Une liste de billets et une page par billet. |
| Réunir des photos et de courtes légendes | [Mur d’images](https://hub.webette.org/fr/starters/feed/) · Plusieurs publications sur une page. |
| Raconter un voyage | [Carnet de voyage](https://hub.webette.org/fr/starters/carnet/) · Les cartes postales de la démonstration de webette. |
| Organiser des leçons avec un sommaire | [Manuel](https://hub.webette.org/fr/starters/guide/) · Une collection par série de leçons. |

Le jeu propose les deux langues. Les textes de Mica et du carnet sont en français. Ceux du blog, du mur et du manuel sont en anglais.

La langue de l’application ne traduit pas le contenu du site.

## Insérer le ZIP

1. Sur la fiche de la cartouche, téléchargez le ZIP. Gardez-le tel quel.
2. Dans l’application webette, choisissez **Dossier → Insérer une cartouche…**, sélectionnez le ZIP puis cliquez sur **Insérer**.

Avant de confirmer, vérifiez qui a publié le ZIP et d’où vient votre copie. Comparez les identifiants de **Plugins inclus** à ceux qu’annonce l’auteur. La console webette affiche leurs noms. Elle ne montre pas leur code et ne garantit pas ce qu’ils font.

Pour examiner un plugin avant de décider, ouvrez le ZIP avec votre lecteur d’archives. Dans `_plugins`, cherchez le dossier du plugin. Lisez son `README.md` et son fichier `.js` comme du texte. Un en-tête correct indique seulement que webette reconnaît le plugin.

> [!WARNING]
> Si la cartouche contient des [plugins](/fr/reference/glossary/#plugin), webette vous les présente avant de créer le site. Ils peuvent exécuter du code sur votre ordinateur. **Faire confiance** vaut pour la cartouche entière. En cas de doute, choisissez **Éjecter**.

3. Nommez le dossier de votre site et cliquez sur **Choisir l’emplacement…**. Sélectionnez le dossier qui l’accueillera.
4. Cliquez sur **Test → Site web**. Vous pouvez maintenant comparer le résultat dans le navigateur et les fichiers que le bouton **Dossier** ouvre dans l’application.

Quand l’auteur a prévu un guide pour sa cartouche, vous le trouverez dans **Réglages → Guide du site**.

Pour reprendre votre travail, ouvrez **Dossier → Dossiers récents** et sélectionnez votre site. Le ZIP sert uniquement à créer une nouvelle copie.

Si webette refuse l’insertion, consultez [Une cartouche est refusée](/fr/features/troubleshooting/#une-cartouche-est-refusee).
