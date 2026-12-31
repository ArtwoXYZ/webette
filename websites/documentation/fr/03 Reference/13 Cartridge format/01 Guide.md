# Format des cartouches

Une [cartouche](/fr/reference/glossary/#cartouche) est un ZIP dont le premier niveau est le dossier du site. Quand vous ouvrez l’archive, vous devez voir immédiatement `webette.config.ts`.

La [leçon de création d’une cartouche](/fr/developers/cartridge/) montre comment réunir les fichiers. Les deux ZIP ci-dessous sont des exemples complets que vous pouvez examiner.

> [!WARNING]
> Les fichiers d’une entrée marquée `draft.webt` ou `unlisted.webt` peuvent se retrouver dans une cartouche valide. [Préparez une copie à partager](/fr/developers/cartridge/#preparer-le-dossier) et retirez ce qui doit rester privé.

## Choisir le format

| Version | Manifeste et contenu |
| --- | --- |
| [Format 1 · ZIP](/assets/downloads/mon-site.zip) | `"format": 1`. Omettez la clé `plugins`. Textes, images, polices, templates et CSS. |
| [Format 2 · ZIP](/assets/downloads/mon-site-plugin.zip) | `"format": 2` et un tableau `plugins` non vide, sans doublons. L’application présente la liste et demande une seule validation pour le projet entier à chaque insertion. |

Le format 2 autorise aussi les scripts du navigateur dans le dossier défini par `templates.assets.dir` et les fichiers audio et vidéo. Les deux formats permettent un guide.

Un ZIP de [plugin seul](/fr/reference/write-a-plugin/#distribuer-un-plugin) s’installe manuellement dans un site.

### Partager un site sans plugin

Un site avec seulement des textes, des images et un thème HTML et CSS tient dans le format 1. Avec un fichier `.mp3` ou le [script `reading.js`](/fr/features/templates-and-layouts/#reagir-a-un-clic-dans-le-navigateur), **aucun des deux formats ne convient si le site n’a pas de plugin**. Le format 1 refuse ces fichiers et le format 2 exige au moins un plugin.

- Pour qu’une autre personne **modifie le site**, partagez ses sources dans [un dépôt Git](/fr/cookbook/open-from-git/) ou une archive ordinaire. Retirez les brouillons, les données privées, `_public` et `.webette` de la copie. Le destinataire extrait le dossier, vérifie sa provenance et sa configuration, puis utilise **Dossier → Choisir un dossier…**.
- Pour que les visiteurs **consultent le site**, [préparez une copie publique](/fr/cookbook/publish-a-folder/#preparer-une-copie). Le format des cartouches ne limite pas les fichiers que le moteur peut publier.

## Manifeste

Enregistrez le [manifeste](/fr/reference/glossary/#manifeste) dans `_starter/manifest.json`, en UTF-8. Sa taille maximale est de 4 096 octets.

Tous les champs ci-dessous sont requis, sauf `plugins` qui dépend du format. Les chaînes sont non vides et sans caractères de contrôle. [Exemple complet](/fr/developers/cartridge/#decrire-la-cartouche).

| Champ | Valeur |
| --- | --- |
| `format` | Nombre entier `1` ou `2` |
| `id` | 48 caractères au plus. Première lettre de `a` à `z`, puis minuscules ASCII, chiffres ou tirets |
| `name`, `description` | Nom de la cartouche, 60 caractères. Description, 230 |
| `author`, `license` | Auteur, 80 caractères. Licence, 60 |
| `webette` | Version minimale du moteur au format `2026.10.0`, 20 caractères au plus |
| `title`, `lang` | Titre du site, 100 caractères. Code de langue, par exemple `fr` ou `fr-CA`, 32 |
| `label`, `preview` | Les deux valeurs sont exactement `_starter/label.png` |
| `plugins` | Format 2 uniquement. Chaque identifiant suit les règles de `id`. |

Le PNG de l’étiquette doit peser au plus 1 Mio et mesurer au plus 1 600 × 1 200 pixels. La fenêtre affiche le haut de l’image, centrée horizontalement. Utilisez 880 × 580 et gardez le titre pour `name`.

À l’insertion, l’application compare les trois nombres de `webette` à ceux de son moteur. Si la cartouche demande `2026.10.0`, un moteur `2026.9.0` est trop ancien. Un moteur `2026.10.0` ou plus récent passe ce contrôle. [Choisir la version minimale](/fr/developers/cartridge/#decrire-la-cartouche).

## Configuration du site

Dans une cartouche, `webette.config.ts` contient `export default` suivi d’un objet JSON. Le point-virgule final est facultatif.

Utilisez des guillemets doubles pour les clés et les chaînes. L’ordre des clés et l’indentation sont libres.

L’application lit cet objet sans exécuter le fichier.

La [commande `--config`](/fr/developers/cartridge/#verifier-la-configuration) affiche un exemple à partir du manifeste. Elle ne convertit pas votre configuration. Remplacez les calculs par leurs résultats et retirez les imports dans la copie à distribuer. Pour modifier le Markdown avec du code, [placez la transformation dans un plugin](/fr/reference/site-configuration/#transformer-les-titres-dans-une-cartouche) et déclarez-le au format 2.

| Clé | Ce que vérifie webette |
| --- | --- |
| `site.title` et `site.lang` | Les valeurs correspondent à `title` et `lang` du manifeste. |
| `templates.root` | Le dossier du thème se trouve dans le site. |
| `templates.default` | Les cinq rôles `wrapper`, `layout`, `index`, `notFound` et `accessForbidden` désignent des fichiers `.hbs` du thème. |
| `templates.custom` | Chaque [layout associé à un index ou à une entrée](/fr/reference/template-context/#choix-du-layout) existe aussi dans le thème. |
| `plugins` | Les identifiants et leur ordre correspondent au manifeste. Chaque module a son `README.md`. |

Les chemins des templates partent de `templates.root`. Le moteur charge les [layouts](/fr/reference/glossary/#layout) placés directement dans `layout/`. Vous choisissez leurs noms.

Avec `"root": "_theme"` et `"layout": "layout/project.hbs"`, incluez `_theme/layout/project.hbs`. Le wrapper peut se trouver ailleurs dans le thème.

Conservez vos [options de site](/fr/reference/site-configuration/#templates-et-assets), par exemple les tailles d’images, le tri ou `pluginConfig`. Gardez les scripts destinés au navigateur dans le dossier des assets, séparés des [plugins](/fr/reference/glossary/#plugin).

### Identifiants des plugins

- Avec une liste de chemins, le nom du fichier sans `.js` donne l’identifiant. Ainsi, `_plugins/reading-time/reading-time.js` correspond à `reading-time`.
- Avec `"plugins": { "dir": "_plugins" }`, le nom du sous-dossier donne l’identifiant. Placez un seul module `.js` dans chaque sous-dossier et inscrivez les identifiants dans le manifeste par ordre alphabétique.

L’application compare ces noms à ceux du manifeste **sans exécuter les modules**. Elle ne lit donc pas le `pluginId` exporté. Au build, le moteur utilise ce `pluginId` en priorité. S’il vaut `duration`, le plugin cherchera ses options dans `pluginConfig.duration` même si le manifeste affichait `reading-time`.

Gardez le même identifiant dans le dossier, le nom du module, son `pluginId` et le manifeste. Si votre [site ordinaire utilise un module `.mjs`](/fr/reference/write-a-plugin/#charger-un-plugin), fournissez une version `.js` dans la cartouche et mettez à jour le chemin déclaré.

## Fichiers à inclure

Incluez un `README.md` à la racine, la configuration, le manifeste, l’étiquette et les templates déclarés. Ces fichiers doivent être présents et non vides. L’exemple qui suit utilise `_templates` comme dossier de thème. Les noms des templates viennent de `webette.config.ts`.

```text
README.md
_templates/wrapper/wrapper.hbs
_templates/layout/index.hbs
_templates/layout/entry.hbs
_templates/layout/not-found.hbs
_templates/layout/access-forbidden.hbs
```

- Les deux formats acceptent `.md`, `.txt`, `.webt`, `.hbs`, `.css`, `.woff2`, `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.avif` et `.ico`.
- En format 2, ajoutez si besoin `.mp4`, `.webm`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a` ou `.aac`. Les SVG admis sont `_logo/icone.svg`, `_logo/logo.svg` et `_logo/symbole.svg`. Les scripts du navigateur se terminent par `.js`.
- Dans chaque dossier de `_plugins`, placez le module et son [README](/fr/developers/plugin/#decrire-le-plugin). Vous pouvez aussi y inclure `LICENSE.txt` et `NOTICE.txt`. Regroupez les dépendances dans le module avant distribution.

## Guide du site

L’application cherche les fichiers Markdown dans `_guide/fr` si elle est en français, puis dans `_guide`, puis dans `_guide/en`. En anglais, elle inverse les deux langues. Elle s’arrête au premier dossier qui fournit des pages.

Numérotez les pages dans l’ordre voulu. La console webette examine les 32 premiers fichiers `.md` visibles. Elle dispose de 64 Kio au total. Si une page dépasse la place restante, elle la saute et essaie la suivante.

Par exemple, après 50 Kio de texte, il reste 14 Kio. Une page de 16 Kio sera ignorée. La suivante, si elle pèse 8 Kio, pourra encore s’afficher.

Donnez à chaque page un titre `#` en première ligne et du texte en dessous. À défaut de titre, le nom du fichier sert de libellé. [Exemple de guide](/fr/developers/cartridge/#guider-la-premiere-modification).

## ZIP refusé

### Fichier absent ou vide

La vérification du contenu concerne les fichiers nécessaires à la cartouche. Les marqueurs [`draft.webt` et `unlisted.webt`](/fr/reference/webette-files/#draft-webt) peuvent rester vides.

Le chemin affiché part de la racine du site. Par exemple, pour `_templates/layout/project.hbs`, ouvrez le dossier `_templates` du ZIP, puis `layout`.

| Message | Correction |
| --- | --- |
| **Fichier absent de la cartouche** | Ajoutez le fichier ou corrigez son chemin dans [la configuration](#configuration-du-site). Les majuscules comptent. |
| **Fichier vide dans la cartouche** | Ouvrez le fichier dans le dossier du site, rétablissez son contenu et enregistrez-le. |

[Recréez la cartouche](/fr/developers/cartridge/#creer-le-zip), cliquez sur **Réessayer** et choisissez le nouveau ZIP.

> [!CHECK]
> Si l’application vous demande de choisir un ZIP alors que vous venez de le faire, vérifiez les [mises à jour](/fr/features/console/#mettre-a-jour-la-console-webette). Les premières Nightly exigeaient les noms de templates des exemples.

### En-tête de plugin incomplet

Dans le [README du plugin](/fr/developers/plugin/#decrire-le-plugin), regroupez les lignes `Name`, `Version`, `Author` et `License` sans laisser de ligne vide entre elles.

La commande de création de webette vérifie ces quatre lignes. Avec un autre outil, la cartouche peut s’ouvrir et le moteur ignorer le plugin.

### Autres causes de refus

1. Vérifiez le premier niveau et les [fichiers imposés](#fichiers-a-inclure). Écartez `_public`, `_model`, les fichiers cachés, les liens symboliques et les dossiers de dépendances.
2. Contrôlez les noms. Maximum 96 caractères par composant, 220 par chemin, 12 composants. Deux noms qui diffèrent seulement par la casse ou la représentation d’un accent entrent en conflit. Évitez les [noms réservés](/fr/reference/names-and-addresses/#noms-portables).
3. Vérifiez les limites de 256 éléments, dossiers du ZIP compris, 16 Mio compressés et 64 Mio décompressés.
4. Comparez [le manifeste](#manifeste) et [la configuration](#configuration-du-site). Si l’application demande une mise à jour, vérifiez la version minimale du moteur avant de recommencer l’insertion.

La lecture de l’étiquette ne lance aucun plugin. L’installation vérifie que le ZIP n’a pas changé entre la lecture et la création du dossier. [Testez ensuite le site](/fr/developers/cartridge/#tester-comme-un-destinataire) avant de le diffuser.
