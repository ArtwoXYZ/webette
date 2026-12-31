# Écrire un jeu narratif

[Jouez à La Ligne de nuit](https://hub.webette.org/assets/game/) jusqu’au premier choix. Sur le quai, vous pouvez consulter le tableau des départs ou poser une question à Ada. Vous allez ouvrir un kiosque et proposer une troisième possibilité.

## Retrouvez le quai

Téléchargez la [cartouche Jeu narratif](https://hub.webette.org/fr/starters/game/). Dans la dernière version de Webette Nightly, choisissez **Dossier → Insérer une cartouche** et ouvrez le ZIP. La console vous indique que l’extension `visual-novel` va s’exécuter sur votre ordinateur. Si vous faites confiance à la source du ZIP, acceptez la cartouche et créez votre dossier.

Appuyez sur **Test**, puis sur **Site web**. Choisissez **FR** et commencez une partie. Appuyez sur **M** pour ouvrir le **Plan**. Au-dessus du dessin, vous voyez le nom du fichier et le numéro de la ligne affichée. Sélectionnez **Le quai** pour rejouer la scène.

Dans `index/fr/01 Le quai`, le jeu lit `01 Le billet.txt` puis `02 Minuit.txt`. Chaque ligne de texte correspond à un clic. Le nom entre crochets indique qui parle. Les deux dernières lignes du second fichier proposent les choix.

## Ouvrez le kiosque

Dans `index/fr`, créez un dossier `09 Le kiosque`. Ajoutez un fichier texte `01 Journal.txt` et copiez ces lignes.

```text
@bg quai
@music minuit
@left malo
@sound cloche
[Malo] Tu as vu la date du journal ?

C’est l’édition de demain. En première page, une photo de nous deux, sur ce quai.
-> Le tableau
```

Enregistrez. Le plan signale que le kiosque est isolé. Vous pouvez déjà cliquer dessus pour le lire. Pour que les joueurs puissent y aller, ajoutez cette ligne à la fin de `index/fr/01 Le quai/02 Minuit.txt`.

```text
- Acheter le journal -> Le kiosque
```

Choisissez **Le quai** dans le plan. Avancez jusqu’au troisième choix et achetez le journal. La flèche `-> Le tableau` vous ramène à la suite de l’histoire. Les destinations reprennent le nom des dossiers sans le numéro. Pour écrire votre propre fin, remplacez la flèche par `@end À la une`.

Le plan relie les scènes qui se rejoignent par des pointillés. En choisissant un de ces raccourcis, vous arrivez par la branche correspondante. **Retour** vous ramène au choix qui vous y a conduit.

## Mettez la scène en images

Rangez vos images, vidéos et sons dans `_media`. Donnez un nom distinct à chaque image ou vidéo. Vous pouvez déplacer `malo.webp` dans un sous-dossier et garder `@left malo`. Seuls les fichiers appelés par le jeu sont copiés à la publication.

- `@bg quai` reprend le décor de la gare. Essayez `@bg #203144` pour un fond uni, ou `@bg traversee` pour la vidéo du trajet.
- `@right ada` fait entrer Ada à droite. `@center malo` place Malo au milieu. `@left -` libère la gauche. `@clear` fait sortir tout le monde.
- `@bounce left right` fait sursauter les deux personnages présents. `@shake screen` secoue l’image. Écrivez ces indications avant la réplique concernée.
- `@sound cloche` joue un son une fois. `@music minuit` lance une boucle. Répétez son nom au début de la scène suivante pour la laisser jouer. `@music -` l’arrête.
- `@full billet | Le billet porte la date de demain.` montre le billet seul. Le texte après la barre sert de description. Remettez ensuite le décor et les personnages de votre choix.

## Tenez compte d’un choix passé

Dans `02 Le tableau/01 Les lettres.txt`, ajoutez ces trois lignes juste avant `@shake screen`.

```text
@if Le kiosque
Sur la photo du journal, la clé est déjà dans ma main.
@endif
```

Ouvrez le tableau directement depuis le quai, puis faites le détour par le kiosque. La phrase apparaît seulement la deuxième fois. **Historique** permet de repartir d’une réplique déjà lue.

## Préparez votre propre jeu

- Changez le titre et l’affiche dans `index/fr/00 Titre.txt`. Pour ne garder que le français, retirez `index/en` de votre copie.
- Dans `_templates/assets/theme.css`, `--gold` règle la couleur du billet, `--panel` celle des dialogues et `--dialogue` la police du texte. Modifiez les crédits dans `_templates/assets/labels.js`.
- Dans le jeu, **Réglages** permet d’agrandir le texte, de l’afficher d’un coup, de régler séparément la musique et les sons ou de couper les animations.

Arrêtez **Test**, puis appuyez sur **Générer**. Si une scène reste isolée ou si une boucle n’a aucune sortie, webette indique le dossier à corriger. Une fois [le jeu en ligne](/fr/cookbook/publish-a-folder/), les lecteurs gardent la même adresse du début à la fin. Le plan et la notice restent dans votre copie. Le scénario entier est envoyé au navigateur, y compris les fins encore à découvrir.

Les parties sont enregistrées dans le navigateur, par langue et par adresse. Renommer une scène ou supprimer un passage peut rendre une ancienne sauvegarde inutilisable.
