# Format des cartouches

Une [cartouche](/fr/reference/glossary/#cartouche) est un ZIP des fichiers sources du site. `webette.config.ts` se trouve à la racine de l’archive.

> [!WARNING]
> Le ZIP peut contenir des brouillons et des entrées non listées. Retirez tout contenu privé de la copie à partager.

## Choisir le format

| Manifeste | Plugins | Exemple |
| --- | --- | --- |
| `"format": 1` | Aucun. Omettre `plugins` dans le manifeste. | [ZIP · sans plugin](/assets/downloads/mon-site.zip) |
| `"format": 2` | Tableau `plugins` obligatoire, non vide et sans doublons. | [ZIP · avec plugin](/assets/downloads/mon-site-plugin.zip) |

À chaque insertion d’une cartouche au format 2, la console demande une confirmation pour l’ensemble des plugins. [Distribuer un plugin seul](/fr/reference/write-a-plugin/#distribuer-un-plugin).

### Partager un site sans plugin

Le JavaScript du navigateur fonctionne dans les deux formats. Une [recherche dans le thème](/fr/cookbook/search-articles/) peut lire `webette.json` en format 1 avec `site.publicModel` à `true`.

Pour partager les sources d’un site audio ou vidéo sans plugin, utilisez une archive ordinaire ou [Git](/fr/cookbook/open-from-git/). Pour [publier le site](/fr/cookbook/publishing/), le format des cartouches n’intervient pas.

## Fichiers à inclure

| Obligatoire | Emplacement dans le ZIP |
| --- | --- |
| Présentation du site | `README.md` |
| [Configuration](#configuration-du-site) | `webette.config.ts` |
| [Manifeste](#manifeste) | `_starter/manifest.json` |
| Étiquette | `_starter/label.png` |
| Thème et icônes déclarées | Chemins de `templates` et `site.icons.source` |
| Plugins du format 2 | Chaque module `.js` déclaré et son `README.md` |

### Types de fichiers acceptés

| Format | Fichiers supplémentaires |
| --- | --- |
| 1 et 2 | `.md`, `.txt`, `.webt`, `.hbs`, `.css`, `.woff2`, `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.avif`, `.ico` |
| 1 et 2 | `.js` du navigateur dans `templates.assets.dir` |
| 2 | `.mp4`, `.webm`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a`, `.aac` |
| 2 | `_logo/icone.svg`, `_logo/logo.svg`, `_logo/symbole.svg` |
| 2 | `LICENSE.txt` et `NOTICE.txt` dans le dossier du plugin |

## Manifeste

`_starter/manifest.json` · UTF-8 · 4 096 octets maximum · [Exemple complet](/fr/developers/cartridge/#decrire-la-cartouche)

Tous les champs sont obligatoires, sauf `plugins` qui dépend du format. Les chaînes sont non vides et sans caractères de contrôle.

| Champ | Valeur | Caractères max. |
| --- | --- | --- |
| `format` | Entier `1` ou `2` | — |
| `id` | `^[a-z][a-z0-9-]*$` | 48 |
| `name` | Nom de la cartouche | 60 |
| `description` | Description de la cartouche | 230 |
| `author` | Auteur | 80 |
| `license` | Licence | 60 |
| `webette` | Version minimale du moteur, par exemple `2026.10.0` | 20 |
| `title` | Titre du site | 100 |
| `lang` | Code de langue, par exemple `fr` ou `fr-CA` | 32 |
| `label`, `preview` | `_starter/label.png` pour les deux champs | — |
| `plugins` | Format 2. Tableau d’identifiants suivant la règle de `id`. | 48 par identifiant |

Version du moteur · [`--version`](/fr/reference/command-line/#aide-et-diagnostic) donne les trois nombres à utiliser, sans le `v`. La console refuse les cartouches qui demandent un moteur plus récent.

Étiquette · PNG de 1 Mio et 1 600 × 1 200 px maximum. Taille conseillée de 880 × 580 px. La console affiche le haut de l’image, centré horizontalement.

## Configuration du site

`webette.config.ts` · `export default` suivi d’un objet JSON. Clés et chaînes entre guillemets doubles, sans import, calcul ni fonction. La console lit ce fichier sans l’exécuter.

| Clé | Règle |
| --- | --- |
| `site.title`, `site.lang` | Valeurs identiques à `title` et `lang` du manifeste |
| `templates.root` | Dossier du thème dans le site. Les chemins des templates partent de ce dossier. |
| `templates.default.wrapper` | Fichier `.hbs` du thème |
| `templates.default` | `layout`, `index`, `notFound`, `accessForbidden` → fichiers `.hbs` directement dans `layout/` |
| `templates.custom` | Même règle pour chaque [layout personnalisé](/fr/reference/template-context/#choix-du-layout) |
| `plugins` | Mêmes identifiants, dans le même ordre que le manifeste |

`templates.root = "_theme"` + `templates.default.layout = "layout/article.hbs"` → `_theme/layout/article.hbs`

### Identifiants des plugins

| `webette.config.ts` | Identifiant du manifeste | Ordre |
| --- | --- | --- |
| `"plugins": ["_plugins/rss/rss.js"]` | `rss` · nom du fichier sans `.js` | Ordre de la liste |
| `"plugins": { "dir": "_plugins" }` | Nom du sous-dossier, un module `.js` par dossier | Alphabétique |

À la génération, le moteur utilise d’abord le `pluginId` exporté pour lire [`pluginConfig`](/fr/plugins/plugin-settings/). Gardez le même identifiant dans le module et le manifeste.

### Reprendre les réglages de la console

Une cartouche ne peut pas contenir [`webette.settings.json`](/fr/reference/site-settings/). Dans une copie du site, reportez les valeurs à partager dans `webette.config.ts`, puis retirez `webette.settings.json` de la copie.

| Dans `webette.settings.json` | Dans `webette.config.ts` |
| --- | --- |
| `site`, `images`, `markdown` | Même clé dans la même rubrique. Gardez `site.title` et `site.lang` identiques au manifeste |
| `templates.layout` | `templates.default.layout` |
| `templates.index` | `templates.default.index` |
| `build`, `serve` | Réglages locaux de génération et d’aperçu, à laisser hors de la cartouche |

## Créer le ZIP

Depuis la racine du [dépôt de webette](/fr/developers/first-site/#installer-le-moteur), indiquez le dossier du site et le chemin d’un nouveau ZIP à l’extérieur du site.

```sh
bun run scripts/pack-cartridge.ts "/chemin/vers/site" "/chemin/vers/site.zip"
```

Le script vérifie les fichiers avant d’écrire le ZIP. Il ignore `_public`, les noms commençant par un point et les fichiers `.log`.

### Afficher un exemple de configuration

```sh
bun run scripts/pack-cartridge.ts "/chemin/vers/site" --config
```

`--config` affiche un exemple à partir du manifeste et laisse les fichiers intacts. Adaptez les chemins au thème.

## Guide du site

| Langue de la console | Premier dossier qui fournit des pages |
| --- | --- |
| Français | `_guide/fr` → `_guide` → `_guide/en` |
| English | `_guide/en` → `_guide` → `_guide/fr` |

- 32 premiers fichiers `.md` visibles, dans l’ordre des noms.
- 64 Kio au total. Une page trop longue pour l’espace restant est ignorée.
- Titre `#` en première ligne, sinon nom du fichier. [Exemple de guide](/fr/developers/cartridge/#guider-la-premiere-modification).

## ZIP refusé

| Vérification | Limite ou correction |
| --- | --- |
| Taille | 16 Mio compressés, 64 Mio décompressés |
| Nombre d’éléments | 256, dossiers du ZIP compris |
| Chemins | 220 caractères, 12 composants de 96 caractères maximum. [Noms autorisés](/fr/reference/names-and-addresses/#noms-portables). |
| Doublons | La casse et les différentes représentations Unicode d’un même accent ne distinguent pas deux chemins. |
| **Fichier absent de la cartouche** | Vérifier la racine du ZIP, le chemin configuré et les majuscules. |
| **Fichier vide dans la cartouche** | Rétablir le contenu du fichier requis. Les marqueurs `.webt` peuvent rester vides. |
| En-tête de plugin incomplet | [En-tête de `README.md`](/fr/reference/write-a-plugin/#creer-une-page) · Quatre libellés en gras, sans ligne vide entre eux |
| Fichier interdit | Retirer les liens symboliques, données locales, dépendances et types de fichiers non admis. |
