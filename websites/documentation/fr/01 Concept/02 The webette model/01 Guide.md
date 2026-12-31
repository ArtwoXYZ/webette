# Du dossier au HTML

Pourquoi le lien affiche-t-il « Mon entrée » alors que le texte s’appelle `01 Texte.md` ? Gardez [l’aperçu du premier site](/fr/developers/first-site/#parcourir-le-site) ouvert sur **Ma collection**. On va changer une seule chose à la fois.

## Lire le dossier

Ouvrez les deux [layouts de la première leçon](/fr/developers/first-site/#afficher-les-index-et-l-entree). Le même dossier intervient à deux endroits.

- Sur `/ma-collection/`, `layout/index.hbs` parcourt `entries`. Il crée un lien pour chaque [entrée](/fr/reference/glossary/#entree) de la collection. Le dossier `01 Mon entrée` fournit l’intitulé **Mon entrée**.
- Sur `/ma-collection/mon-entree/`, `layout/entry.hbs` parcourt `blocks`. Le [bloc](/fr/reference/glossary/#bloc) `01 Texte.md` fournit le paragraphe sur les semis.

Le nom du dossier détermine donc le titre et l’adresse du lien. Le texte du bloc détermine ce que vous lisez en suivant ce lien.

## Changer le nom du dossier

Renommez `Ma collection/01 Mon entrée` en `Ma collection/01 Mon entrée renommée`.

L’index de **Ma collection** se rafraîchit. Le lien affiche maintenant **Mon entrée renommée** et mène à `/ma-collection/mon-entree-renommee/`. Le paragraphe sur les semis est resté intact.

Revenez à la liste et rendez au dossier son nom `01 Mon entrée`. Le lien retrouve son adresse initiale. Cliquez dessus.

## Ouvrir les données de l’entrée

À chaque build, webette décrit le site avant de produire le HTML. Cette description s’appelle le **[modèle de données](/fr/reference/glossary/#modele-de-donnees)**. Ouvrez `_public/_model/entries/ma-collection/mon-entree.json` dans votre éditeur.

| Champ | Valeur et rôle |
| --- | --- |
| `rawName` | `01 Mon entrée`, le nom sur le disque |
| `path` | `Ma collection/01 Mon entrée`, le chemin de l’entrée depuis la racine du site |
| `name` | `Mon entrée`, le nom sans numéro |
| `slug` | `mon-entree`, l’identifiant court de l’entrée |
| `route` | `/ma-collection/mon-entree/`, l’adresse que les liens utilisent |

Le fichier `_public/_model/site.json` donne une [vue d’ensemble du site](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index). Les fichiers sous `entries` détaillent les entrées des collections. Sous `indexes`, vous retrouverez les blocs de l’accueil.

Gardez `_model` sur votre ordinateur, car ces fichiers peuvent révéler des chemins locaux.

## Suivre un bloc

Dans `01 Texte.md`, remplacez `**trois pots**` par `**quatre pots**`. Enregistrez et comparez ces trois endroits.

1. Dans le JSON de l’entrée, `blocks[0].content.raw` contient les astérisques tels que vous les avez saisis.
2. Dans `blocks[0].content.html`, le même texte est entouré de balises `<strong>`. webette a converti le Markdown.
3. Dans `_public/ma-collection/mon-entree/index.html`, vous retrouvez ce HTML à l’endroit de la boucle `{{#each blocks}}` du [layout de l’entrée](/fr/developers/first-site/#afficher-les-index-et-l-entree).

Rétablissez « trois pots ». Une modification dans `_public` serait perdue au prochain build. Modifiez toujours le fichier d’origine.

## Choisir où intervenir

| Ce que vous voulez changer | Où intervenir |
| --- | --- |
| Le lien dans la liste | `layout/index.hbs` boucle sur `entries` et utilise `route`. |
| Le titre sans toucher au lien | [name.webt](/fr/features/names-and-descriptions/#changer-le-titre) fournit une valeur à `displayName`. |
| La présentation d’un bloc | Un [partial](/fr/developers/templates/#creer-un-partial) peut être partagé par les layouts. |
| Une valeur calculée avant le rendu | Un [hook de plugin](/fr/developers/plugin/#choisir-un-hook) peut compléter les données d’une entrée. |

Arrêtez l’aperçu avec **Ctrl+C** dans le terminal. On va maintenant [réunir les deux boucles de rendu](/fr/developers/templates/#creer-un-partial).
