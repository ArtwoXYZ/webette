# Format des cartouches

Une [cartouche](/fr/reference/glossary/#cartouche) contient les fichiers d’un site web dans une archive ZIP. Quand vous ouvrez le ZIP, vous devez voir directement `webette.config.ts`, sans avoir à ouvrir un dossier supplémentaire.

Vous pouvez examiner les deux versions de **Mon site** dans le tableau ci-dessous. La première contient le site et son thème. La seconde ajoute le plugin qui calcule le temps de lecture. La [leçon de création d’une cartouche](/fr/developers/cartridge/) montre comment réunir les fichiers.

> [!WARNING]
> Les fichiers d’une entrée marquée `draft.webt` ou `unlisted.webt` peuvent se retrouver dans une cartouche valide. [Préparez un dossier à part](/fr/developers/cartridge/#preparer-le-dossier) et vérifiez tout ce que vous y copiez.

## Choisir le format

| Version | Manifeste et contenu |
| --- | --- |
| [Format 1 · ZIP](/assets/downloads/mon-site.zip) | `"format": 1`. Omettez la clé `plugins`. Le site fonctionne sans plugin. |
| [Format 2 · ZIP](/assets/downloads/mon-site-plugin.zip) | `"format": 2` et un tableau `plugins` non vide, sans doublons. L’application présente la liste et demande une seule validation pour le projet entier à chaque insertion. |

Les deux formats acceptent un guide et des scripts JavaScript pour le navigateur. Le format 2 accepte aussi les fichiers audio et vidéo.

Un ZIP de [plugin seul](/fr/reference/write-a-plugin/#distribuer-un-plugin) s’installe manuellement dans un site.

### Partager un site sans plugin

La cartouche **Guide** utilise le format 1. Son thème ajoute [un champ de recherche](/fr/cookbook/search-articles/) grâce au fichier `_templates/assets/search.js`. Ce script s’exécute dans le navigateur des visiteurs. Il lit le fichier `webette.json` que webette crée à chaque génération.

Pour distribuer un thème qui utilise le modèle public, réglez [`site.publicModel`](/fr/reference/site-configuration/#site-et-collections) sur `true` dans `webette.config.ts`. Les choix enregistrés dans `webette.settings.json` restent sur votre ordinateur.

Si votre site contient des fichiers audio ou vidéo et n’utilise aucun plugin, vous pouvez le partager de deux façons.

- Pour qu’une autre personne **modifie le site**, partagez ses sources dans [un dépôt Git](/fr/cookbook/open-from-git/) ou une archive ordinaire. Retirez les brouillons, les données privées, `_public` et `.webette` de la copie. Le destinataire extrait le dossier, vérifie sa provenance et sa configuration, puis utilise **Dossier → Choisir un dossier…**.
- Pour que les visiteurs **consultent le site**, [générez le site et publiez-le](/fr/cookbook/publish-a-folder/). Le format des cartouches ne limite pas les fichiers que le moteur peut publier.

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

Le champ `webette` indique la version la plus ancienne du moteur avec laquelle vous avez testé la cartouche. Pour connaître la vôtre, lancez `bun run packages/engine/src/cli.ts --version` depuis le [dossier `webette`](/fr/developers/first-site/#installer-le-moteur). Recopiez les trois nombres, sans le `v`. Le numéro à quatre parties de **Webette Nightly** désigne l’application.

À l’insertion, l’application compare ces trois nombres à ceux de son moteur. Si la cartouche demande `2026.10.0`, un moteur `2026.9.0` est trop ancien. Un moteur `2026.10.0` ou plus récent passe ce contrôle.

## Configuration du site

Quand vous [créez le ZIP](/fr/developers/cartridge/#creer-le-zip), webette lit `webette.config.ts` sans l’exécuter. Dans la copie à partager, gardez `export default` suivi d’un objet JSON. Mettez les clés et les chaînes entre guillemets doubles. L’ordre des clés et l’indentation sont libres. Le point-virgule final est facultatif.

Si votre configuration utilise du code, remplacez les calculs par leurs résultats et retirez les imports. Pour modifier le Markdown, [placez la transformation dans un plugin](/fr/reference/site-configuration/#transformer-les-titres-dans-une-cartouche) et déclarez-le au format 2.

| Clé | Ce que vérifie webette |
| --- | --- |
| `site.title` et `site.lang` | Les valeurs correspondent à `title` et `lang` du manifeste. |
| `templates.root` | Le dossier du thème se trouve dans le site. |
| `templates.default` | Les cinq rôles `wrapper`, `layout`, `index`, `notFound` et `accessForbidden` désignent des fichiers `.hbs` du thème. |
| `templates.custom` | Chaque [layout associé à un index ou à une entrée](/fr/reference/template-context/#choix-du-layout) existe aussi dans le thème. |
| `plugins` | Les identifiants et leur ordre correspondent au manifeste. Chaque module a son `README.md`. |

Les chemins des templates partent de `templates.root`. Le moteur charge les [layouts](/fr/reference/glossary/#layout) placés directement dans `layout/`. Vous choisissez leurs noms.

Dans **Mon site**, `"root": "_templates"` et `"layout": "layout/entry.hbs"` indiquent que le fichier à inclure est `_templates/layout/entry.hbs`. Si vous appelez votre dossier de thème `_theme`, changez aussi la valeur de `root`. Le wrapper peut se trouver dans un autre sous-dossier du thème.

Conservez vos [options de site](/fr/reference/site-configuration/#templates-et-assets), par exemple les tailles d’images, le tri ou `pluginConfig`. Gardez les scripts destinés au navigateur dans le dossier des assets, séparés des [plugins](/fr/reference/glossary/#plugin).

### Afficher un exemple de configuration

Si vous avez déjà écrit `_starter/manifest.json`, vous pouvez vous en servir pour obtenir un exemple de `webette.config.ts`. Depuis le [dossier `webette`](/fr/developers/first-site/#installer-le-moteur), remplacez le chemin entre guillemets par celui du dossier qui contient `_starter`.

```sh
bun run scripts/pack-cartridge.ts "/chemin/vers/mon-site-partage" --config
```

L’option `--config` affiche dans le terminal un exemple qui reprend le titre, la langue et les éventuels plugins du manifeste. Les chemins des templates sont ceux du thème d’exemple. Adaptez-les à vos fichiers si vous reprenez ce texte.

Cette commande laisse votre configuration intacte. C’est [la création du ZIP](/fr/developers/cartridge/#creer-le-zip) qui vérifie votre fichier `webette.config.ts`.

### Identifiants des plugins

- Avec une liste de chemins, le nom du fichier sans `.js` donne l’identifiant. Ainsi, `_plugins/reading-time/reading-time.js` correspond à `reading-time`.
- Avec `"plugins": { "dir": "_plugins" }`, le nom du sous-dossier donne l’identifiant. Placez un seul module `.js` dans chaque sous-dossier et inscrivez les identifiants dans le manifeste par ordre alphabétique.

L’application compare ces noms à ceux du manifeste **sans exécuter les modules**. Elle ne lit donc pas le `pluginId` exporté. Lors de la génération, le moteur utilise ce `pluginId` en priorité. S’il vaut `duration`, le plugin cherchera ses options dans `pluginConfig.duration` même si le manifeste affichait `reading-time`.

Gardez le même identifiant dans le dossier, le nom du module, son `pluginId` et le manifeste. Si votre [site ordinaire utilise un module `.mjs`](/fr/reference/write-a-plugin/#charger-un-plugin), fournissez une version `.js` dans la cartouche et mettez à jour le chemin déclaré.

## Fichiers à inclure

Voici les fichiers obligatoires pour la cartouche **Mon site** au format 1. Ils doivent tous contenir quelque chose. Pour votre propre thème, reprenez les chemins définis dans `webette.config.ts`.

```text
README.md
webette.config.ts
_starter/manifest.json
_starter/label.png
_templates/wrapper/wrapper.hbs
_templates/layout/index.hbs
_templates/layout/entry.hbs
_templates/layout/not-found.hbs
_templates/layout/access-forbidden.hbs
```

- Les deux formats acceptent `.md`, `.txt`, `.webt`, `.hbs`, `.css`, `.woff2`, `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.avif` et `.ico`. Les scripts `.js` du navigateur doivent se trouver dans le dossier du thème défini par `templates.assets.dir`.
- En format 2, ajoutez si besoin `.mp4`, `.webm`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a` ou `.aac`. Les SVG admis sont `_logo/icone.svg`, `_logo/logo.svg` et `_logo/symbole.svg`.
- Dans chaque dossier de `_plugins`, placez le module et son [README](/fr/developers/plugin/#decrire-le-plugin). Vous pouvez aussi y inclure `LICENSE.txt` et `NOTICE.txt`. Regroupez les dépendances dans le module avant distribution.

### Fichiers à laisser sur votre ordinateur

La [commande de création du ZIP](/fr/developers/cartridge/#creer-le-zip) ignore `_public`, les noms qui commencent par un point, dont `.webette`, et ceux qui se terminent par `.log`. Si vous générez le site dans un autre dossier, laissez-le en dehors de la copie.

La commande refuse `webette.settings.json` à côté de `webette.config.ts`. Pour transmettre certains [réglages du site](/fr/reference/site-settings/#ou-sont-enregistres-mes-choix), reportez-les dans `webette.config.ts` et retirez `webette.settings.json` de la copie.

## Guide du site

L’application cherche les fichiers Markdown dans `_guide/fr` si elle est en français, puis dans `_guide`, puis dans `_guide/en`. En anglais, elle inverse les deux langues. Elle s’arrête au premier dossier qui fournit des pages.

Numérotez les pages dans l’ordre voulu. La console webette examine les 32 premiers fichiers `.md` visibles. Elle dispose de 64 Kio au total. Si une page dépasse la place restante, elle la saute et essaie la suivante.

Par exemple, après 50 Kio de texte, il reste 14 Kio. Une page de 16 Kio sera ignorée. La suivante, si elle pèse 8 Kio, pourra encore s’afficher.

Donnez à chaque page un titre `#` en première ligne et du texte en dessous. À défaut de titre, le nom du fichier sert de libellé. [Exemple de guide](/fr/developers/cartridge/#guider-la-premiere-modification).

## ZIP refusé

### Fichier absent ou vide

La vérification du contenu concerne les fichiers nécessaires à la cartouche. Les marqueurs [`draft.webt` et `unlisted.webt`](/fr/reference/webette-files/#draft-webt) peuvent rester vides.

Le chemin affiché part du dossier du site. Par exemple, pour `_templates/layout/entry.hbs`, ouvrez le dossier `_templates` du ZIP, puis `layout`. Vous devez y trouver `entry.hbs`.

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

1. Vérifiez le premier niveau et les [fichiers imposés](#fichiers-a-inclure). Écartez `_public`, `.webette`, les fichiers cachés, les liens symboliques et les dossiers de dépendances.
2. Contrôlez les noms. Maximum 96 caractères par composant, 220 par chemin, 12 composants. Deux noms qui diffèrent seulement par la casse ou la représentation d’un accent entrent en conflit. Évitez les [noms réservés](/fr/reference/names-and-addresses/#noms-portables).
3. Vérifiez les limites de 256 éléments, dossiers du ZIP compris, 16 Mio compressés et 64 Mio décompressés.
4. Comparez [le manifeste](#manifeste) et [la configuration](#configuration-du-site). Si l’application demande une mise à jour, vérifiez la version minimale du moteur avant de recommencer l’insertion.

La lecture de l’étiquette ne lance aucun plugin. L’installation vérifie que le ZIP n’a pas changé entre la lecture et la création du dossier. [Essayez la cartouche](/fr/developers/cartridge/#essayer-la-cartouche) avant de la diffuser.
