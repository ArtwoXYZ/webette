# Du dossier au HTML

Dans la [première leçon](/fr/developers/first-site/), vous avez nommé un dossier `01 Mon entrée`. Sur le site, « Mon entrée » apparaît dans la liste des entrées, en haut de la page et dans l’onglet du navigateur. Comment webette retrouve-t-il ce titre aux trois endroits ?

## Retrouver la page de l’entrée

Ouvrez le dossier `mon-site`. Quand vous avez lancé la commande `build`, webette a créé un fichier HTML pour chaque page du site.

<figure class="example">
  <div class="files"><b>Ma collection</b><span class="folder">01 Mon entrée</span><span class="inside">01 Texte.md</span></div>
  <div class="files"><b>_public/ma-collection</b><span class="folder">mon-entree</span><span class="inside">index.html</span></div>
  <figcaption>Le fichier <code>01 Texte.md</code> est un bloc de l’entrée. Le fichier <code>index.html</code> est la page que webette a générée pour cette entrée.</figcaption>
</figure>

Dans votre éditeur de texte, ouvrez `_public/ma-collection/mon-entree/index.html`. Cherchez `<h1>`.

```html
<h1>Mon entrée</h1>
```

Le fichier `_templates/layout/entry.hbs` qui a servi à créer cette page contient pourtant `<h1>{{displayName entry}}</h1>`. Pour remplacer cette expression par le titre de l’entrée, webette s’est servi de son **[modèle de données](/fr/reference/glossary/#modele-de-donnees)**.

## Ouvrir les données de l’entrée

Pendant la génération, webette lit vos dossiers et réunit dans le modèle les collections, les entrées, les index et leurs blocs. Vous pouvez consulter [le modèle de la dernière génération](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index) dans `mon-site/.webette/build/model`.

Ouvrez `entries/ma-collection/mon-entree.json` dans ce dossier. Si vous ne voyez pas `.webette`, affichez les fichiers cachés dans votre gestionnaire de fichiers.

| Champ | Valeur | D’où vient-elle ? |
| --- | --- | --- |
| `rawName` | `01 Mon entrée` | C’est le nom du dossier. |
| `name` | `Mon entrée` | webette a retiré le numéro. |
| `slug` | `mon-entree` | C’est la forme du nom utilisée dans l’adresse. |
| `route` | `/ma-collection/mon-entree/` | L’adresse de l’entrée reprend celle de sa collection. |

Par défaut, le [helper `displayName`](/fr/reference/template-helpers/#noms-et-valeurs) utilise `name`. C’est ainsi que le titre **Mon entrée** se retrouve dans `<h1>`.

## Suivre un bloc

Dans le même fichier JSON, cherchez `blocks`. C’est la liste des blocs de l’entrée. Le premier, `blocks[0]`, correspond à `01 Texte.md`.

Retrouvez les mots « en gras » du dernier paragraphe. Ils apparaissent sous deux formes.

| Dans le bloc | Extrait |
| --- | --- |
| `content.raw` contient le texte du fichier Markdown. | `**en gras**` |
| `content.html` contient le texte converti en HTML. | `<strong class="webt-md">en gras</strong>` |

C’est cette deuxième version que la boucle de `entry.hbs` insère dans la page avec `{{{content.html}}}`. Vous pouvez retrouver la même balise `<strong>` dans le fichier HTML ouvert tout à l’heure.

Pour corriger le texte, modifiez `01 Texte.md`. À chaque génération, webette recrée le fichier JSON et la page HTML à partir de vos fichiers.

## Le contexte de chaque page

Pour afficher la page d’une entrée, le template a besoin de ses blocs. Pour afficher l’index d’une collection, il lui faut la liste de ses entrées. Les données que webette fournit au template pour la page en cours forment son **[contexte](/fr/reference/glossary/#contexte)**.

| Page | Layout | Ce qu’il utilise |
| --- | --- | --- |
| Accueil | `index.hbs` | `collections` pour le lien vers **Ma collection** et `blocks` pour le message de bienvenue. |
| Index de **Ma collection** | `index.hbs` | `collection` pour le titre et `entries` pour la liste des liens. |
| Page de **Mon entrée** | `entry.hbs` | `entry` pour le titre et `blocks` pour le texte. |

### Quand une boucle change de contexte

Ouvrez `_templates/layout/index.hbs` et cherchez la boucle `{{#each entries}}`. Sur l’index de **Ma collection**, elle crée le lien vers **Mon entrée**.

<figure class="scope">
  <div><b>Index de Ma collection</b><code>entries</code>
    <div><b>Première entrée</b><code>name → Mon entrée</code><code>route → /ma-collection/mon-entree/</code></div>
  </div>
  <figcaption>Dans la boucle, <code>this</code> désigne une entrée à la fois. Après <code>{{/each}}</code>, on retrouve le contexte de l’index.</figcaption>
</figure>

À l’intérieur de la boucle, `{{displayName this}}` donne le titre du lien. Sur la page de l’entrée, `{{displayName entry}}` donne le même titre dans `<h1>`. Vous retrouvez cette expression dans le `<title>` du [wrapper](/fr/developers/first-site/#donner-un-titre-a-l-onglet), pour l’onglet du navigateur.

## Changer le titre aux trois endroits

Dans le terminal ouvert dans `webette`, relancez l’aperçu.

```sh
bun run packages/engine/src/cli.ts serve "/chemin/vers/mon-site" --port 0
```

Ouvrez l’adresse indiquée, puis cliquez sur **Ma collection**. Laissez cette page ouverte.

Dans `mon-site/Ma collection/01 Mon entrée`, créez un fichier [`name.webt`](/fr/features/names-and-descriptions/#changer-le-titre) à côté de `01 Texte.md`. Écrivez-y cette ligne et enregistrez.

```text
Mettre du texte en gras
```

Le lien s’appelle maintenant **Mettre du texte en gras**. Cliquez dessus. Le titre a aussi changé en haut de la page et dans l’onglet. L’adresse se termine toujours par `/mon-entree/` puisque le nom du dossier est resté le même.

Quand `name.webt` existe, `displayName` utilise son contenu en priorité. Vous avez changé les trois titres avec un seul fichier.

Supprimez le fichier `name.webt` que vous venez d’ajouter. Quand **Mon entrée** réapparaît, arrêtez l’aperçu avec **Ctrl+C**. Les fichiers de la dernière génération dans `_public` et `.webette/build/model` sont restés intacts.
