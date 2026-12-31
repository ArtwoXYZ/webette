# Du dossier au HTML

Pourquoi le lien affiche-t-il « Mon article » alors que le texte s’appelle `01 Texte.md` ? Gardez [l’aperçu du premier site](/fr/developers/first-site/#parcourir-le-site) ouvert sur **Articles**. On va changer une seule chose à la fois.

## Lire le dossier

Suivez le chemin `Articles/01 Mon article/01 Texte.md` de gauche à droite.

| Sur le disque | Ce que webette en fait |
| --- | --- |
| `Articles` | Une **collection** regroupe les pages d’une rubrique. Son **index** les liste sur `/articles/`. |
| `01 Mon article` | Une **entrée** est une page de contenu. Elle a un titre et une adresse. |
| `01 Texte.md` | Un **bloc** fournit une partie de la page. Deux fichiers dans cette entrée donneraient deux blocs sur la même page. |

Dans les [templates de la première leçon](/fr/developers/first-site/#afficher-la-liste-et-l-article), repérez `{{#each entries}}` et `{{#each blocks}}`. La première boucle crée un lien par entrée. La seconde affiche le contenu des blocs d’une seule entrée.

## Changer le nom du dossier

Renommez `Articles/01 Mon article` en `Articles/01 Mon nouvel article`. La page **Articles** se rafraîchit. Le lien affiche maintenant **Mon nouvel article** et mène à `/articles/mon-nouvel-article/`. Le paragraphe sur les semis est resté intact.

Revenez à la liste et rendez au dossier son nom `01 Mon article`. Le lien retrouve son adresse initiale. Cliquez dessus.

## Ouvrir les données de la page

À chaque build, webette décrit le site avant de produire le HTML. Cette description s’appelle le **modèle de données**. Ouvrez `_public/_model/entries/articles/mon-article.json` dans votre éditeur.

| Champ | Valeur et rôle |
| --- | --- |
| `rawName` | `01 Mon article`, le nom sur le disque |
| `path` | `Articles/01 Mon article`, le chemin de l’entrée depuis la racine du site |
| `name` | `Mon article`, le nom sans numéro |
| `slug` | `mon-article`, l’identifiant court de l’entrée |
| `route` | `/articles/mon-article/`, l’adresse que les liens utilisent |

Le fichier `_public/_model/site.json` donne une [vue d’ensemble du site](/fr/reference/model-and-history/#retrouver-une-page). Les fichiers sous `entries` détaillent chaque page. Ils peuvent révéler des chemins locaux. Gardez `_model` sur votre ordinateur.

## Suivre un bloc

Dans `01 Texte.md`, remplacez `**trois pots**` par `**quatre pots**`. Enregistrez et comparez ces trois endroits.

1. Dans le JSON de l’article, `blocks[0].content.raw` contient les astérisques tels que vous les avez saisis.
2. Dans `blocks[0].content.html`, le même texte est entouré de balises `<strong>`. webette a converti le Markdown.
3. Dans `_public/articles/mon-article/index.html`, vous retrouvez ce HTML à l’endroit de la boucle `{{#each blocks}}` du [layout d’article](/fr/developers/first-site/#afficher-la-liste-et-l-article).

Rétablissez « trois pots ». Une modification dans `_public` serait perdue au prochain build. Modifiez toujours le fichier d’origine.

## Choisir où intervenir

| Ce que vous voulez changer | Où intervenir |
| --- | --- |
| Le lien dans la liste | `layout/index.hbs` boucle sur `entries` et utilise `route`. |
| Le titre sans toucher au lien | [name.webt](/fr/features/names-and-descriptions/#changer-le-titre) fournit une valeur à `displayName`. |
| La présentation d’un bloc | Un [partial](/fr/developers/templates/#creer-un-partial) peut être partagé par les layouts. |
| Une valeur calculée avant le rendu | Un [hook de plugin](/fr/developers/plugin/#choisir-un-hook) peut compléter les données d’une entrée. |

Arrêtez l’aperçu avec **Ctrl+C** dans le terminal. On va maintenant [réunir les deux boucles de rendu](/fr/developers/templates/#creer-un-partial).
