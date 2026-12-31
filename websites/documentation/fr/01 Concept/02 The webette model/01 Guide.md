# Du dossier au HTML

Une [entrée](/fr/reference/glossary/#entree) apparaît souvent à deux endroits. Dans la liste de sa collection, on lit son titre et on peut suivre un lien. Sur sa propre page, on lit le texte en entier.

Les deux pages utilisent la même entrée. Pour comprendre pourquoi elles affichent des choses différentes, suivons une génération de site, du dossier jusqu’au navigateur. Vous n’avez encore aucun fichier à créer.

## Lire le dossier

Imaginons un site qui possède une seule collection. Son unique entrée contient un bloc de texte.

<figure class="example">
  <div class="files"><b>Ma collection</b><span class="folder">01 Mon entrée</span><span class="inside">01 Texte.md</span></div>
  <div class="paper"><b>Mon entrée</b><span>J’ai réservé un coin de la cuisine pour mes semis.</span></div>
  <figcaption>Le titre vient du dossier de l’entrée. Le paragraphe vient du fichier Markdown qu’il contient.</figcaption>
</figure>

Une **[collection](/fr/reference/glossary/#collection)** regroupe des entrées. Chaque **entrée** se compose de **[blocs](/fr/reference/glossary/#bloc)**. Ici, le fichier `01 Texte.md` fournit un bloc. Ajouter une photo à côté du texte donnerait deux blocs dans la même entrée.

webette reconnaît le rôle d’un dossier en regardant ce qu’il contient. Ici, le bloc `01 Texte.md` fait de `01 Mon entrée` une entrée. Le dossier `Ma collection` regroupe les dossiers des entrées.

Que se passerait-il si vous déplaciez `01 Texte.md` directement dans `Ma collection` ? webette lirait `Ma collection` comme une entrée et la liste disparaîtrait. Pour donner un texte à la collection, placez ce bloc dans son [dossier `index`](/fr/features/navigation-and-indexes/#presenter-une-collection).

Une entrée peut aussi se trouver directement dans le dossier du site. C’est souvent le cas pour une fiche de contact.

## Comment webette génère le site

Chaque fois que vous lancez un [build](/fr/reference/glossary/#build), le moteur lit la configuration du site et charge les plugins que vous avez activés.

<figure class="walk">
  <ol>
    <li><b>Dossiers</b>webette repère les entrées et leurs blocs.<small>01 Texte.md</small></li>
    <li><b>Modèle</b>Il lit le texte et prépare son HTML.<small>content.html</small></li>
    <li><b>Pages</b>Les templates assemblent le HTML pour chaque adresse.<small>index.html</small></li>
  </ol>
</figure>

Le **[modèle de données](/fr/reference/glossary/#modele-de-donnees)** est la représentation du site en mémoire. webette y conserve les collections, les entrées, leurs blocs et les relations entre eux. Un [plugin](/fr/reference/glossary/#plugin) peut compléter ces données, par exemple en calculant le temps de lecture de chaque entrée.

Pour chaque adresse, webette choisit un [layout](/fr/reference/glossary/#layout) et lui fournit les données utiles à cette page. Le [wrapper](/fr/reference/glossary/#wrapper) place le résultat dans le document HTML commun au site.

Le navigateur reçoit des fichiers déjà générés. Quand un visiteur clique sur un lien, il ouvre une autre page. Ce clic ne relance aucun template sur le serveur.

## Le contexte de chaque page

Le **[contexte](/fr/reference/glossary/#contexte)** d’un template est l’ensemble des données que celui-ci peut lire pendant le rendu. Prenons les trois adresses de notre site.

| Page à générer | Données à utiliser |
| --- | --- |
| Accueil `/` | `collections` contient **Ma collection**. Les entrées hors collection se trouvent dans `rootEntries`. |
| Index `/ma-collection/` | `collection` désigne **Ma collection**. La liste `entries` contient **Mon entrée**. |
| Entrée `/ma-collection/mon-entree/` | `entry` désigne **Mon entrée**. La liste `blocks` fournit son bloc de texte. |

L’accueil et l’index de la collection peuvent eux aussi avoir des blocs. Le dossier spécial `index` sert à leur en donner.

Même un index sans bloc fournit un objet `entry` au wrapper. Celui-ci peut ainsi lire `entry.route` sur les trois pages. Le [contexte des index](/fr/reference/template-context/) détaille les champs présents selon les dossiers du site.

Sur les trois pages, `site.title` donne le titre du site et `model` permet de consulter le modèle complet. Pour afficher une liste publique, partez de la liste préparée pour cette page. Elle tient compte des entrées que l’auteur a retirées des listes.

### Quand une boucle change de contexte

Sur l’index, vous voulez écrire un lien par entrée. Le template part de la page, où il trouve la liste `entries`. Pendant chaque tour de boucle, il lit **une entrée de cette liste**.

<figure class="scope">
  <div><b>Index de Ma collection</b><code>entries</code>
    <div><b>Première entrée</b><code>name → Mon entrée</code><code>route → /ma-collection/mon-entree/</code></div>
  </div>
  <figcaption>Dans la boucle, le nom et l’adresse sont ceux de l’entrée. À la fin de la boucle, le template retrouve le contexte de l’index.</figcaption>
</figure>

Sur la page de l’entrée, on parcourt plutôt `blocks`. Le contexte de chaque tour est alors **un bloc**. C’est à cet endroit qu’on peut lire le HTML du texte. [Voir les expressions Handlebars correspondantes](/fr/reference/template-context/#lire-les-donnees-dans-une-boucle).

## Suivre un bloc

Imaginons que vous ajoutiez cette phrase dans `01 Texte.md`.

```md
Un sachet de graines, un peu de terre et **trois pots**.
```

Le passage en gras prend trois formes au cours du build.

| Où les lire | Ce qu’on trouve |
| --- | --- |
| Fichier et champ `content.raw` du bloc | `**trois pots**` |
| Champ `content.html` du même bloc | `<strong class="webt-md">trois pots</strong>` dans le paragraphe |
| Page dans le navigateur | **trois pots** |

Le moteur interprète le Markdown. Le template décide où insérer le résultat dans la page.

## Ouvrir les données de l’entrée

Après un build local, vous pouvez inspecter une copie du modèle dans `_public/_model`. C’est utile si le template affiche une valeur différente de celle que vous attendiez.

- `site.json` donne la [vue d’ensemble du site](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index).
- `entries/ma-collection/mon-entree.json` décrit notre entrée. Son premier bloc se trouve dans `blocks[0]`.
- `indexes` contient les données des index auxquels vous avez donné des blocs.

Modifiez les fichiers d’origine. Un nouveau build remplace les fichiers générés, y compris les exports JSON.

Pour vérifier un champ ajouté par un plugin, ouvrez le JSON de l’entrée. Le résumé dans `site.json` ne reprend qu’une partie des champs. Par exemple, la [durée de lecture](/fr/developers/plugin/#tester-le-plugin) se trouve uniquement dans le détail.

## Changer le nom du dossier

Pour le dossier `01 Mon entrée`, webette conserve le nom complet dans `rawName`, le nom sans numéro dans `name` et la forme courte `mon-entree` dans `slug`. La [route](/fr/reference/glossary/#route) donne l’adresse de la page.

Changer le numéro modifie l’ordre par défaut. Renommer le dossier en `01 Mon entrée renommée` change aussi la route de cet exemple. Pour changer le titre tout en gardant les liens existants, utilisez [name.webt](/fr/features/names-and-descriptions/#changer-le-titre).

## Choisir où intervenir

- **Le texte de l’entrée** se modifie dans son bloc Markdown.
- **Les liens de la collection** se construisent dans le layout d’index, à partir de `entries`.
- **Le rendu d’une photo** peut être partagé par plusieurs layouts dans un [partial](/fr/reference/glossary/#partial).

### Du plugin à la page

Pour afficher un temps de lecture sous le titre, le [plugin de la quatrième leçon](/fr/developers/plugin/) compte les mots de l’entrée. Il prévoit 200 mots par minute et arrondit à la minute supérieure.

Pendant le build, webette appelle une fonction du plugin, un [hook](/fr/reference/glossary/#hook). Elle reçoit l’entrée à modifier et un objet `ctx`, le **contexte du hook**. Le plugin peut y vérifier si le moteur a lu le contenu des fichiers avant de compter les mots.

<figure class="walk">
  <ol>
    <li><b>Plugin</b>Le hook compte les mots et calcule la durée.<small>120 mots</small></li>
    <li><b>Template</b>Le layout lit la durée ajoutée à l’entrée.<small>readingMinutes → 1</small></li>
    <li><b>Navigateur</b>Le lecteur voit la durée sous le titre.<small>1 min de lecture</small></li>
  </ol>
</figure>

Le **contexte du template** contient l’entrée avec son nouveau champ `readingMinutes`. Le plugin a déjà fait le calcul. Le template peut afficher la même durée sur la page de l’entrée et dans la liste de la collection.
