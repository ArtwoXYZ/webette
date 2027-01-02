# Écrire un jeu narratif

La cartouche **Jeu narratif** permet d’écrire une histoire que vos lecteurs parcourent en faisant des choix. [Essayez le jeu La Ligne de nuit](https://hub.webette.org/assets/game/) jusqu’au premier choix. Sur le quai, vous pouvez consulter le tableau des départs ou parler à Ada.

Vous allez ajouter un troisième choix, **Acheter le journal**. Une phrase s’affichera ensuite uniquement si vous avez acheté le journal.

## Se repérer dans le scénario

Téléchargez la [cartouche Jeu narratif](https://hub.webette.org/fr/starters/game/) et [insérez le ZIP](/fr/concept/learn-more/#inserer-le-zip). Elle inclut le [plugin](/fr/reference/glossary/#plugin) `visual-novel`.

Dans cette cartouche, le jeu entier s’affiche sur la page d’accueil. Le plugin lit les scènes en français dans `index/fr`. Chaque scène a son propre dossier. Vous choisissez son nom.

1. Appuyez sur **Test → Site web**. Choisissez **FR** et commencez une partie.
2. Appuyez sur **M** pour ouvrir le **Plan**. Au-dessus du dessin, lisez le chemin du fichier et le numéro de la réplique. Sélectionnez **Le quai** pour repartir du début de la scène.
3. Dans votre dossier, ouvrez `index/fr/01 Le quai`. Le jeu lit d’abord `01 Le billet.txt` puis `02 Minuit.txt`. Les deux dernières lignes du second fichier correspondent aux deux choix à l’écran.

<figure class="example">
  <div class="files"><b>fr</b><span class="folder">01 Le quai</span><span class="inside">01 Le billet.txt</span><span class="inside">02 Minuit.txt</span></div>
  <div class="files"><b>fr</b><span class="folder new">09 Le kiosque</span><span class="inside new">01 Journal.txt</span></div>
  <figcaption>Le quai est une scène en deux fichiers. La nouvelle scène, Le kiosque, tient dans un seul fichier. Les deux dossiers vont dans le même dossier de langue.</figcaption>
</figure>

La partie commence dans le premier dossier de scène, ici `01 Le quai`.

Les numéros des fichiers donnent l’ordre des répliques **dans** la scène. À la fin du dernier fichier, une flèche ou les choix du joueur désignent la scène suivante. On peut donc passer de la scène 01 à la scène 09, puis revenir à la 02.

## Créer la scène

Dans `index/fr`, créez un dossier `09 Le kiosque`. À l’intérieur, créez `01 Journal.txt` et copiez ces lignes.

```scene
@bg quai
@music minuit
@left malo
@sound cloche
[Malo] Tu as vu la date du journal ?

C’est l’édition de demain. En première page, une photo de nous deux, sur ce quai.
-> Le tableau
```

Les quatre premières lignes choisissent le décor, lancent la musique, placent Malo à gauche et font sonner la cloche.

Les crochets indiquent qui parle. Une ligne sans nom est lue comme une narration.

La flèche envoie le lecteur vers la scène **Le tableau**. Utilisez le nom du dossier sans son numéro.

Enregistrez. Dans **Plan**, le kiosque apparaît isolé. Vous pouvez déjà le sélectionner pour lire la scène. Il reste à le relier au quai.

## Ajouter le troisième choix

À la fin de `index/fr/01 Le quai/02 Minuit.txt`, ajoutez cette ligne après les deux autres choix.

```scene
- Acheter le journal -> Le kiosque
```

Dans **Plan**, sélectionnez **Le quai**. Avancez jusqu’au choix, achetez le journal et vérifiez que le tableau s’affiche après le kiosque. Les pointillés du plan mènent à une scène déjà dessinée sur une autre branche.

Chaque choix commence par `-`. La flèche seule `-> Le tableau` fait passer directement à la scène suivante. Gardez cette ligne à la fin de la scène du kiosque pour la suite de l’exercice.

## Tenir compte du chemin parcouru

Dans `index/fr/02 Le tableau/01 Les lettres.txt`, juste avant `@shake screen`, ajoutez ces trois lignes.

```scene
@if Le kiosque
Sur la photo du journal, la clé est déjà dans ma main.
@endif
```

Repartez du quai. Consultez le tableau directement.

Revenez au choix avec **Retour** ou **Historique**, puis passez par le kiosque. La phrase apparaît. Revenez une dernière fois au choix et allez directement au tableau. La phrase disparaît, car `@if` tient compte du chemin que vous venez de prendre.

<figure class="walk assembly">
  <label><input type="checkbox"> Acheter le journal avant de consulter le tableau</label>
  <ol aria-live="polite">
    <li><b>01 Le quai</b><span class="listed">Consulter le tableau des départs</span><span class="extra">Acheter le journal</span></li>
    <li class="extra"><b>09 Le kiosque</b>« Tu as vu la date du journal ? »</li>
    <li><b>02 Le tableau</b>La clé dépasse de la serrure. <span class="extra">« Sur la photo du journal, la clé est déjà dans ma main. »</span></li>
  </ol>
  <figcaption>Les deux chemins mènent au même fichier. Le passage entre <code>@if</code> et <code>@endif</code> se lit seulement après le détour par le kiosque.</figcaption>
</figure>

**Variante facultative.** Pour que l’achat du journal termine la partie, remplacez `-> Le tableau` dans la scène du kiosque par `@end À la une`. Vous verrez cette fin à la place du tableau. Rétablissez `-> Le tableau` pour retrouver les deux chemins.

## Images, sons et mouvements

Rangez les fichiers dans `_media`. Donnez des noms distincts aux images et vidéos.

Vous pouvez déplacer `malo.webp` dans un sous-dossier et conserver `@left malo`. Placez les indications avant la réplique à laquelle elles s’appliquent.

| Indication | Effet dans ce jeu |
| --- | --- |
| `@bg quai`, `@bg #203144`, `@bg traversee` | Affiche le décor, une couleur ou la vidéo du trajet. |
| `@right ada`, `@center malo` | Place Ada à droite ou Malo au centre. `@left -` libère la gauche. `@clear` fait sortir tout le monde. |
| `@bounce left right`, `@shake screen` | Fait sursauter les deux personnages présents ou trembler l’écran. |
| `@sound cloche` | Joue un son une fois. |
| `@music minuit` | Lance une boucle. Répétez son nom pour la garder entre deux scènes. `@music -` l’arrête. |

Pour montrer une image seule, écrivez `@full billet | Le billet porte la date de demain.` Le texte après la barre décrit l’image. Rétablissez ensuite le décor et les personnages.

Le [README du plugin](https://tangled.org/artwo.xyz/webette/blob/main/starters/game/_plugins/visual-novel/README.md) réunit les autres commandes.

## Préparer son propre jeu

Pour changer le titre du jeu, écrivez simplement `Le dernier train` dans `index/fr/00 Titre.txt`. Si vous voulez aussi garder l’image de l’écran d’accueil, placez la commande de décor sur la ligne précédente. Le fichier contient alors deux lignes.

```scene
@bg affiche
Le dernier train
```

Sans ce fichier, le jeu prend le titre du site et le premier décor de la scène d’ouverture. L’histoire anglaise est indépendante. Pour ne garder que le français, retirez `index/en` de votre copie.

- Dans `_templates/assets/theme.css`, `--gold` règle la couleur du billet, `--panel` celle des dialogues et `--dialogue` la police. Adaptez les crédits dans `_templates/assets/labels.js`.
- Dans le jeu, **Réglages** permet d’agrandir le texte, de l’afficher immédiatement, de régler séparément les sons et la musique ou de couper les animations.

## Tester avant de publier

Cliquez sur **Sauvegarder**, changez de scène, puis faites **Charger**. La partie reprend à la réplique sauvegardée.

> [!NOTE]
> **Une partie semble avoir disparu ?** Revenez au même navigateur, au même port et à la même langue. Si **Test** utilise un autre port, le navigateur garde une série de sauvegardes distincte. L’aperçu et le jeu publié ont chacun leurs parties. Un autre titre de site ou une autre adresse peut aussi changer la liste affichée.

Changer le nom d’une scène ou le parcours de l’histoire peut rendre une ancienne sauvegarde inutilisable.

Si vous voyez **Brouillon** sur l’écran titre, le fichier `index/draft.webt` concerne le jeu entier. Les scènes sont des blocs de la page d’accueil. Retirez ce fichier quand vous êtes prêt à générer le jeu.

Arrêtez **Test** puis cliquez sur **Générer**. webette signale les scènes inaccessibles depuis le début du jeu et les boucles dont on ne peut pas sortir. Une boucle avec une sortie est possible.

[Publiez le jeu](/fr/cookbook/publish-a-folder/) à la racine du domaine. Les lecteurs gardent la même adresse du début à la fin.

Le plan, le guide et les chemins des sources restent chez vous. Le scénario entier fait partie de la page, y compris les fins encore à découvrir.
