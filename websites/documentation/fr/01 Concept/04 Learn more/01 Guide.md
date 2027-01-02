# Partir d’une cartouche

Une **[cartouche](/fr/reference/glossary/#cartouche)** est un site complet dans un ZIP. Elle réunit les fichiers à modifier, le [thème](/fr/reference/glossary/#theme) et, selon le site, ses plugins et son guide.

Après insertion, vous travaillez dans votre propre dossier. Vous pouvez repartir du même ZIP pour créer un autre site.

## Choisir une cartouche

Que voulez-vous mettre sur votre site ? Dans la cartouche **Blog**, chaque [entrée](/fr/reference/glossary/#entree) est un article. Dans **Portfolio**, c’est un projet qui peut réunir plusieurs photos, un film et un texte. Vous trouverez ces deux cartouches et d’autres modèles de sites dans le [catalogue](https://hub.webette.org/fr/).

| Ce que vous voulez faire | Point de départ |
| --- | --- |
| Présenter des projets en plein écran | [Portfolio](https://hub.webette.org/fr/starters/portfolio/) · [Voir Mica](https://hub.webette.org/assets/portfolio/) puis [ajouter vos images](/fr/cookbook/customize-a-portfolio/). |
| Raconter une histoire à choix | [Jeu narratif](https://hub.webette.org/fr/starters/game/) · [Jouer à La Ligne de nuit](https://hub.webette.org/assets/game/) puis [écrire une scène](/fr/cookbook/write-a-visual-novel/). |
| Publier des notes au fil du temps | [Blog](https://hub.webette.org/fr/starters/blog/) · Une liste de billets et une page par billet. |
| Réunir des photos et de courtes légendes | [Mur d’images](https://hub.webette.org/fr/starters/feed/) · Plusieurs publications sur une page. |
| Raconter un voyage | [Carnet de voyage](https://hub.webette.org/fr/starters/carnet/) · Les cartes postales de la démonstration de webette. |
| Organiser des leçons avec un sommaire | [Manuel](https://hub.webette.org/fr/starters/guide/) · Une collection par série de leçons. |

Le jeu est en français et en anglais. Le portfolio et le carnet sont en français. Les exemples du blog, du mur et du manuel sont en anglais. Vous pouvez remplacer leurs textes par les vôtres, quelle que soit la langue de l’application.

## Insérer le ZIP

Sur la fiche de la cartouche, téléchargez le ZIP. Gardez-le tel quel.

Vérifiez qui a publié la cartouche. Si elle contient des [plugins](/fr/reference/glossary/#plugin), repérez leurs noms sur la fiche. Vous pourrez les comparer à la liste **Plugins inclus** dans la console.

Pour examiner un plugin, ouvrez le ZIP avec votre lecteur d’archives. Dans `_plugins`, cherchez le dossier du plugin. Vous pouvez lire son `README.md` et son fichier `.js` dans un éditeur de texte.

> [!WARNING]
> Les plugins peuvent exécuter du code sur votre ordinateur. Le bouton **Faire confiance** vaut pour toute la cartouche. En cas de doute, choisissez **Éjecter**.

1. Dans la console webette, choisissez **Dossier → Insérer une cartouche…**. Sélectionnez le ZIP, puis cliquez sur **Insérer**.
2. Si webette vous présente une liste de plugins, vérifiez les noms avant de confirmer.
3. Nommez le dossier de votre site et cliquez sur **Choisir l’emplacement…**. Choisissez où le créer sur votre ordinateur.
4. Cliquez sur **Test**, puis sur **Site web** pour voir le résultat dans votre navigateur. Cliquez sur **Dossier** pour ouvrir les fichiers à modifier.

Quand l’auteur a prévu un guide pour sa cartouche, vous le trouverez dans **Réglages → Guide du site**.

Pour reprendre votre travail, ouvrez **Dossier → Dossiers récents** et sélectionnez votre site. Le ZIP sert uniquement à créer une nouvelle copie.

Si webette refuse l’insertion, consultez [Une cartouche est refusée](/fr/features/troubleshooting/#une-cartouche-est-refusee).
