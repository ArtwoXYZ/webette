# Du dossier au HTML

Sur le site web, un clic sur **Ma collection** ouvre la liste des entrées. Un clic sur **Mon entrée** affiche son texte. Voyons comment webette crée ces deux pages à partir des mêmes dossiers.

Vous retrouverez ce site dans les cinq leçons du parcours. Pour cette première étape, vous pouvez suivre les explications sans rien installer.

## Lire le dossier

Le fichier `01 Texte.md` est un **[bloc](/fr/reference/glossary/#bloc)** de texte. Il se trouve dans le dossier `01 Mon entrée`. Cette **[entrée](/fr/reference/glossary/#entree)** fait partie de la **[collection](/fr/reference/glossary/#collection)** appelée **Ma collection**.

<figure class="example">
  <div class="files"><b>Ma collection</b><span class="folder">01 Mon entrée</span><span class="inside">01 Texte.md</span></div>
  <div class="paper"><b>Mon entrée</b><span>Pour modifier ce texte, ouvrez le fichier 01 Texte.md.</span></div>
  <figcaption>Sur la page de l’entrée, le titre vient du nom du dossier et le premier paragraphe du fichier qu’il contient.</figcaption>
</figure>

C’est le contenu d’un dossier qui indique son rôle à webette. Si vous ajoutez une image à côté de `01 Texte.md`, **Mon entrée** contient deux blocs. Si vous ajoutez un autre dossier d’entrée à côté de `01 Mon entrée`, **Ma collection** contient deux entrées.

Un fichier de texte placé directement dans `Ma collection` ferait de ce dossier une entrée. Pour afficher une introduction au-dessus de la liste des entrées, placez plutôt ce texte dans [`Ma collection/index`](/fr/features/navigation-and-indexes/#presenter-une-collection).

Vous pouvez aussi créer une [entrée hors collection](/fr/concept/everything-is-a-folder/#creer-une-page-de-contact) en plaçant son dossier directement dans le dossier du site.

## Comment webette génère le site

Quand vous lancez la génération du site (le **[build](/fr/reference/glossary/#build)**), webette lit votre configuration et charge les [plugins](/fr/reference/glossary/#plugin) que vous avez activés.

<figure class="walk">
  <ol>
    <li><b>Dossiers</b>webette repère les entrées et leurs blocs.<small>01 Texte.md</small></li>
    <li><b>Modèle de données</b>webette lit le texte et prépare son HTML.<small>content.html</small></li>
    <li><b>Pages</b>Les templates indiquent où afficher le texte.<small>index.html</small></li>
  </ol>
</figure>

Le **[modèle de données](/fr/reference/glossary/#modele-de-donnees)** regroupe en mémoire les collections, les entrées, les index et leurs blocs. Un [template](/fr/reference/glossary/#template) décrit comment afficher ces données en HTML.

Pour chaque page, webette choisit un template appelé [layout](/fr/reference/glossary/#layout). Le layout de l’index de **Ma collection** affiche un lien vers **Mon entrée**. Celui de l’entrée affiche son titre et ses blocs. Un autre template, le [wrapper](/fr/reference/glossary/#wrapper), contient le HTML commun aux deux pages.

Le site est **statique**. Quand vous cliquez sur le lien, le serveur vous envoie le fichier HTML que webette a déjà préparé.

## Le contexte de chaque page

Les données que webette fournit au template pour afficher une page forment son **[contexte](/fr/reference/glossary/#contexte)**. Voici les trois pages de **Mon site** et les données qui nous intéressent pour chacune.

| Page | Données du contexte |
| --- | --- |
| Accueil `/` | `collections` contient **Ma collection**. La liste `rootEntries` est vide tant que le site n’a aucune entrée hors collection. |
| Index de la collection `/ma-collection/` | `collection` désigne **Ma collection**. La liste `entries` contient **Mon entrée**. |
| Page de l’entrée `/ma-collection/mon-entree/` | `entry` désigne **Mon entrée**. La liste `blocks` contient son bloc de texte. |

L’accueil est l’[index](/fr/reference/glossary/#index) du site. Vous pouvez donner des blocs à cet index comme à celui d’une collection en créant un dossier `index` à l’endroit correspondant.

Même si un index n’a aucun bloc, webette fournit au wrapper un objet `entry` qui contient son nom et son adresse. Vous pouvez donc lire `entry.route` sur les trois pages. [Voir le contexte des index](/fr/reference/template-context/#index-et-tags).

Sur chaque page, `site.title` donne le titre du site et `model` permet de consulter le modèle complet. Pour afficher les liens d’une collection, utilisez la liste `entries` de son index. webette en a déjà retiré les entrées [non listées](/fr/reference/glossary/#non-liste).

### Quand une boucle change de contexte

Sur l’index d’une collection, vous pouvez écrire le HTML d’un seul lien et le répéter pour chaque entrée. C’est le rôle d’une boucle.

<figure class="scope">
  <div><b>Index de Ma collection</b><code>entries</code>
    <div><b>Première entrée</b><code>name → Mon entrée</code><code>route → /ma-collection/mon-entree/</code></div>
  </div>
  <figcaption>Avant la boucle, le template lit la liste des entrées. Dans la boucle, il lit le nom et l’adresse d’une entrée à la fois.</figcaption>
</figure>

Sur la page de l’entrée, la boucle parcourt `blocks`. À chaque tour, vous avez accès aux données d’un bloc. Vous pouvez ainsi lire le texte d’un bloc, puis l’adresse d’une image. [Voir comment écrire ces boucles en Handlebars](/fr/reference/template-context/#lire-les-donnees-dans-une-boucle).

## Suivre un bloc

Voici la dernière phrase du fichier `01 Texte.md`.

```md
Pour écrire **en gras**, ajoutez deux astérisques de chaque côté du texte.
```

Le moteur interprète le [Markdown](/fr/reference/glossary/#markdown) du fichier. Le template insère le HTML obtenu à l’endroit voulu dans la page.

| Où regarder | Ce que vous y trouvez |
| --- | --- |
| Fichier et champ `content.raw` du bloc | `**en gras**` |
| Champ `content.html` du même bloc | `<strong class="webt-md">en gras</strong>` dans le paragraphe |
| Page dans le navigateur | **en gras** |

## Ouvrir les données de l’entrée

Après **Générer**, ouvrez le [modèle de données](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index) dans `.webette/build/model`. Vous y retrouverez le texte de chaque bloc tel que le template le reçoit. Les pages destinées à vos visiteurs se trouvent dans `_public`.

- `site.json` donne une [vue d’ensemble du site](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index).
- `entries/ma-collection/mon-entree.json` décrit **Mon entrée**. Son premier bloc se trouve dans `blocks[0]`.
- Le dossier `indexes` contient les données des index auxquels vous avez donné des blocs.

Pour corriger le texte, ouvrez `01 Texte.md`. La prochaine génération remplacera les fichiers JSON.

## Changer le nom du dossier

Pour le dossier `01 Mon entrée`, webette conserve le nom complet dans `rawName`, le nom sans numéro dans `name` et la forme courte `mon-entree` dans `slug`. La [route](/fr/reference/glossary/#route) donne l’adresse de la page.

Si vous changez seulement `01` en `02`, vous modifiez l’ordre de l’entrée dans la liste. Si vous renommez le dossier `01 Mon texte`, la page s’ouvre désormais à l’adresse `/ma-collection/mon-texte/`. Pour changer le titre tout en gardant les liens existants, utilisez [`name.webt`](/fr/features/names-and-descriptions/#changer-le-titre).

## Choisir où intervenir

- Pour corriger une phrase, ouvrez le fichier du bloc de texte.
- Pour afficher un résumé sous chaque lien de la collection, modifiez le layout de son index.
- Pour afficher les images de la même façon sur plusieurs pages, vous pouvez regrouper le HTML correspondant dans un [partial](/fr/reference/glossary/#partial) et l’insérer dans chaque layout.

### Du plugin à la page

Pour afficher un temps de lecture sous le titre, il faut d’abord le calculer. Le [plugin de la quatrième leçon](/fr/developers/plugin/) compte les mots des blocs de texte de chaque entrée. Il prévoit 200 mots par minute et arrondit à la minute supérieure.

Pendant la génération, webette appelle une fonction du plugin, un [hook](/fr/reference/glossary/#hook). Elle reçoit l’entrée et un objet `ctx`, le **contexte du hook**. Le plugin peut y vérifier si webette a lu les fichiers avant de compter les mots.

<figure class="walk">
  <ol>
    <li><b>Plugin</b>Le hook compte les mots et calcule la durée.<small>24 mots comptés</small></li>
    <li><b>Template</b>Le layout lit la durée ajoutée à l’entrée.<small>readingMinutes → 1</small></li>
    <li><b>Navigateur</b>Vous voyez la durée sous le titre.<small>1 min de lecture</small></li>
  </ol>
</figure>

Le **contexte du template** contient maintenant l’entrée avec son nouveau champ `readingMinutes`. Le layout peut afficher la durée où vous le souhaitez. Vous retrouverez ce champ dans le [fichier JSON de l’entrée](/fr/developers/plugin/#tester-le-plugin).
