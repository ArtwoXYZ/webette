# Modèle de données et dates

| Modèle | Emplacement par défaut | Contenu |
| --- | --- | --- |
| [Local](#retrouver-les-entrees-et-les-index) | `.webette/build/model/` | Sources, chemins, réglages et données des plugins. À garder sur votre ordinateur. |
| [Public](#le-modele-public) | `/webette.json` | Données des pages listées, si le partage est activé. |
| [Export CLI](/fr/reference/command-line/#exporter-les-donnees) | `.webette/export/` | Modèle local avec ou sans contenu. |

## Retrouver les entrées et les index

Les chemins sous `.webette/build/model` reprennent les [slugs](/fr/reference/glossary/#slug) des collections et des entrées.

| Données | Fichier JSON |
| --- | --- |
| Configuration, plugins, collections et résumés des entrées | `site.json` |
| Entrée d’une collection | `entries/<collection>/<entree>.json` |
| Entrée hors collection | `root-entries/<entree>.json` |
| Index du site | `indexes/root.json` |
| Index d’une collection | `indexes/collections/<collection>.json` |

Les champs ajoutés par un plugin peuvent figurer uniquement dans le fichier de l’entrée.

## Blocs

`blocks[]` · blocs de l’entrée ou de l’index dans l’ordre de lecture.

| Champ local | Valeur |
| --- | --- |
| `rawName`, `path` | Nom complet et chemin depuis le dossier du site |
| `type` | `markdown`, `image`, `audio`, `video`… |
| `content.raw`, `content.ast`, `content.html` | Texte source, arbre du Markdown et HTML |
| `content.meta`, `content.variants` | Métadonnées et [variantes d’image](/fr/reference/media-settings/#choisir-une-variante) |
| `content.data` | Données structurées, par exemple les liens d’un menu |
| `subBlocks` | Blocs d’un sous-dossier |
| `skipRender` | `true` exclut le bloc de la boucle de rendu habituelle |

## Le modèle public

`site.publicModel: true` rend `/webette.json` accessible dans l’aperçu et ajoute `_public/webette.json` au site généré. Les plugins reçoivent [`ctx.publicModel`](/fr/reference/write-a-plugin/#ongeneratepages) même si le [partage](/fr/reference/site-settings/#recherche-et-filtres) est désactivé.

| Chemin JSON | Données |
| --- | --- |
| `site.title`, `site.lang` | Titre et langue du site |
| `index` | Accueil, si présent |
| `rootEntries[]` | Entrées hors collection |
| `collections[]` | Nom, slug, résumé éventuel et données de l’index s’il existe |
| `collections[].entries[]` | Entrées de la collection |

Le modèle exclut les brouillons, les entrées et collections non listées, même pendant **Test**. Les pages de tags et les pages créées par un plugin ne figurent pas dans `entries`.

### Champs d’une entrée publique

| Champ | Valeur |
| --- | --- |
| `name` | Titre affiché, y compris si `name.webt` le remplace |
| `slug`, `route` | Nom dans l’adresse et chemin de la page |
| `tags[]` | Liste des tags |
| `description`, `createdAt`, `updatedAt` | Résumé et dates, si disponibles |
| `blocks[]` | Médias avec `type`, `name`, `route` et parfois `thumbnail` ou `poster`. Un dossier contient `subBlocks`. |
| `passages[]` | Texte sélectionné par le thème, s’il y en a |

Les index ont aussi `route`, `blocks` et éventuellement `passages`.

## Choisir les passages de texte

`data-webette-text` sélectionne le texte d’une zone HTML pour `passages`. `data-webette-ignore` exclut un élément de cette zone.

```hbs
<div data-webette-text>
  {{#each blocks}}
    {{#if (eq type "markdown")}}{{{content.html}}}{{/if}}
  {{/each}}
</div>
```

Chaque intertitre de `h2` à `h6` commence un passage. Avant le premier intertitre, `id` et `heading` sont vides.

```md
## Accès en bus

La ligne 4 s’arrête devant le parc.
```

```json
{
  "id": "acces-en-bus",
  "heading": "Accès en bus",
  "text": "La ligne 4 s’arrête devant le parc."
}
```

Pour [lier un résultat de recherche](/fr/cookbook/search-articles/) à ce passage, ajoutez `#acces-en-bus` à la valeur de `route`. Vérifiez le texte partagé si le thème affiche le contenu d’une autre entrée dans la zone.

## Suivre une modification

À chaque génération, webette cherche le slug de l’entrée sous l’adresse de sa collection dans le modèle précédent. Une modification de l’empreinte `fingerprint` actualise `updatedAt`.

| Changement | Effet sur les dates automatiques |
| --- | --- |
| Texte, `name.webt` ou `description.webt` | Seule `updatedAt` change |
| Numéro du dossier | Le chemin change, donc `updatedAt` aussi. L’adresse reste la même. |
| `tag.webt` seul | Aucun |
| Nouveau slug ou nouvelle adresse de collection | Nouvelles valeurs pour `createdAt` et `updatedAt` |
| Entrée absente de la génération précédente, par exemple un brouillon | Les deux dates sont fixées à la prochaine génération qui inclut l’entrée |

Seul **Générer** remplace le modèle de référence. **Test** utilise un modèle temporaire. **Publier** envoie les fichiers de la dernière génération.

## Changer d’ordinateur

Copiez les sources et tout le dossier caché `.webette/build/model` avant la première génération. Si [`logging.dirName`](/fr/reference/tool-configuration/#logging) est personnalisé, remplacez `.webette` par ce nom.

Anciennes versions · À la première génération, webette reprend l’historique de `_public/_model` et conserve l’ancien modèle dans `.webette/previous-model`.

## Conserver une date de publication

Le [plugin de dates](/fr/features/tags-and-dates/#fixer-une-date) permet de fixer les dates dans les sources. `historyDates` conserve les dates automatiques.
