# Cartouche Jeu narratif

[Télécharger la cartouche](https://hub.webette.org/fr/starters/game/) · [La Ligne de nuit](https://hub.webette.org/assets/game/) · [Insérer le ZIP](/fr/concept/learn-more/#inserer-le-zip)

## Dossiers et fichiers

Le plugin `visual-novel` lit les scènes dans les blocs de l’index. Le jeu entier se déroule à l’adresse de l’accueil.

| Emplacement | Rôle |
| --- | --- |
| `index/fr/`, `index/en/` | Un scénario complet par langue, avec ses propres noms de scènes |
| `index/fr/00 Titre.txt` | Décor `@bg` facultatif puis titre. À défaut, titre du site et premier décor |
| `index/fr/01 Le quai/` | Une scène par dossier. Le premier dossier ouvre la partie |
| `01 …txt`, `02 …txt` | Blocs de texte lus par ordre numérique dans la scène |
| `_media/` | Images, vidéos et sons. Seuls les médias utilisés sont publiés |

## Syntaxe des scènes

| Ligne | Effet |
| --- | --- |
| `La cloche sonne.` | Narration |
| `[Malo] Le train arrive.` | Réplique de Malo |
| `// Note` | Commentaire ignoré |
| `-> Le tableau` | Passage direct à une scène, nom du dossier sans numéro |
| `- Acheter le journal -> Le kiosque` | Choix du lecteur. Groupez tous les choix à la fin de la scène |
| `@end À la une` | Fin de la partie et titre de la fin |

### Scène et destination

**`index/fr/09 Le kiosque/01 Journal.txt`**

```scene
@bg quai
@music minuit
@left malo
@sound cloche
[Malo] Tu as vu la date du journal ?

C’est l’édition de demain. En première page, une photo de nous deux, sur ce quai.
-> Le tableau
```

Lien vers cette scène parmi les choix de `index/fr/01 Le quai/02 Minuit.txt`.

```scene
- Acheter le journal -> Le kiosque
```

### Condition de visite

`@if` teste le passage par une scène dans le parcours actuel. Revenir en arrière peut annuler la visite. Entre `@if` et `@endif`, seuls le dialogue et la narration sont admis.

```scene
@if Le kiosque
Sur la photo du journal, la clé est déjà dans ma main.
@endif
```

## Décors, personnages et sons

Placez les commandes avant la réplique concernée. Les noms de médias s’écrivent sans extension. Donnez des noms distincts aux images et vidéos, même dans des sous-dossiers différents.

| Commande | Effet |
| --- | --- |
| `@bg quai`, `@bg #203144` | Image, vidéo muette en boucle ou couleur de fond |
| `@left malo`, `@center malo`, `@right ada` | Place un personnage à gauche, au centre ou à droite |
| `@left -`, `@clear` | Retire le personnage de gauche ou tous les personnages |
| `@bounce left right`, `@shake screen` | Anime les positions indiquées ou l’écran entier |
| `@sound cloche` | Son joué une fois |
| `@music minuit`, `@music -` | Lance ou arrête une boucle. Répétez son nom pour la garder entre deux scènes |

`@full billet | Le billet porte la date de demain.` affiche le média seul et retire les personnages. Le texte après `|` décrit le média.

[Formats de médias et commandes du plugin](https://tangled.org/artwo.xyz/webette/blob/main/starters/game/_plugins/visual-novel/README.md)

## Plan et sauvegardes

- **Test → Plan** (`M`) — Scènes, chemins des fichiers et numéros de ligne. Sélectionnez une scène pour la relire.
- **Sauvegarder et Charger** — Les parties dépendent du navigateur, de l’adresse, du port, du titre du site et de la langue. Renommer une scène peut invalider une sauvegarde.
- **Réglages** — Taille et vitesse du texte, sons, musique et animations. Le thème définit ses styles dans `_templates/assets/theme.css` et les crédits dans `_templates/assets/labels.js`.

## Génération

`index/draft.webt` marque le jeu entier comme brouillon. À la génération, webette signale les scènes inaccessibles et les boucles sans sortie.

Le plan et les chemins des sources restent sur votre ordinateur. **La page publiée contient le scénario entier**, y compris les fins encore à découvrir.
