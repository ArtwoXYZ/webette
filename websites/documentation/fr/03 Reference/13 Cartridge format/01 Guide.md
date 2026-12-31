# Format des cartouches

Une cartouche est un ZIP dont le premier niveau est le dossier du site. Quand vous ouvrez l’archive, vous devez voir immédiatement `webette.config.ts`. Le [cours de création d’une cartouche](/fr/developers/cartridge/#preparer-le-dossier) fournit les fichiers à copier.

## Choisir le format

| Version | Manifeste et contenu |
| --- | --- |
| [Format 1](/assets/downloads/mon-site.zip) | `"format": 1`. Omettez la clé `plugins`. Textes, images, polices, templates et CSS. |
| [Format 2](/assets/downloads/mon-site-plugin.zip) | `"format": 2` et un tableau `plugins` non vide, sans doublons. La console présente la liste et demande une seule validation pour le projet entier à chaque insertion. |

Le format 2 autorise aussi les scripts du navigateur sous `_templates/assets/` et les fichiers audio et vidéo. Les deux formats permettent un guide. Un ZIP de [plugin seul](/fr/reference/write-a-plugin/#distribuer-un-plugin) s’installe manuellement dans un site.

## Manifeste

Enregistrez `_starter/manifest.json` en UTF-8. Maximum 4 096 octets. Tous les champs ci-dessous sont requis, sauf `plugins` qui dépend du format. Les chaînes sont non vides et sans caractères de contrôle. [Exemple complet](/fr/developers/cartridge/#decrire-la-cartouche).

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

## Configuration du site

La console attend la sortie exacte de [starterConfig](https://tangled.org/artwo.xyz/webette/blob/main/packages/app/src/shared/cartridge.ts) pour `title`, `lang` et les plugins déclarés. Les fins de ligne Windows sont acceptées. Conservez les espaces et le retour à la ligne final. La [commande avec --config](/fr/developers/cartridge/#verifier-la-configuration) affiche ce fichier.

Les deux formats utilisent `_templates`, publient ses assets sous `/assets` et désactivent la génération de pages de tags. Le format 2 active le moteur d’images, fixe la qualité à 87 et les trois largeurs à 360, 880 et 1 280 pixels. Il déclare chaque plugin par son chemin. Les destinataires peuvent ensuite modifier leur copie.

## Fichiers à inclure

En plus de la configuration, du manifeste et de l’étiquette, ces fichiers doivent être présents et non vides.

```text
README.md
_templates/wrapper/wrapper.hbs
_templates/layout/index.hbs
_templates/layout/post.hbs
_templates/layout/not-found.hbs
_templates/layout/access-forbidden.hbs
```

- Les deux formats acceptent `.md`, `.txt`, `.webt`, `.hbs`, `.css`, `.woff2`, `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.avif` et `.ico`.
- En format 2, ajoutez si besoin `.mp4`, `.webm`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a` ou `.aac`. Les SVG admis sont `_logo/icone.svg`, `_logo/logo.svg` et `_logo/symbole.svg`. Les scripts du navigateur se terminent par `.js`.
- Dans `_plugins/reading-time`, seuls `reading-time.js`, `README.md`, `LICENSE.txt` et `NOTICE.txt` sont admis. Adaptez le nom du module à chaque identifiant. Le moteur attend le [README du plugin](/fr/developers/plugin/#decrire-le-plugin) pour le charger. Regroupez ses dépendances dans le module avant distribution.

## Guide du site

La console cherche les fichiers Markdown dans `_guide/fr` si elle est en français, puis dans `_guide`, puis dans `_guide/en`. En anglais, elle inverse les deux langues. Elle s’arrête au premier dossier qui fournit des pages.

Classez-les par numéro. La console lit les 32 premiers fichiers `.md` admissibles, avec un budget total de 64 Kio. Donnez à chaque page un titre `#` en première ligne et du texte en dessous. À défaut de titre, le nom du fichier sert de libellé. [Exemple de guide](/fr/developers/cartridge/#guider-la-premiere-modification).

## ZIP refusé

Si la [commande de création](/fr/developers/cartridge/#creer-le-zip) indique que l’en-tête du plugin est incomplet, vérifiez les lignes `Name`, `Version`, `Author` et `License` du [README](/fr/developers/plugin/#decrire-le-plugin). Placez-les ensemble, sans ligne vide entre elles. Le script détecte ce problème avant l’écriture du ZIP. Un fichier ZIP créé par un autre outil peut s’insérer et donner un site où ce plugin manque.

1. Vérifiez le premier niveau et les [fichiers imposés](#fichiers-a-inclure). Écartez `_public`, `_model`, les fichiers cachés, les liens symboliques et les dossiers de dépendances.
2. Contrôlez les noms. Maximum 96 caractères par composant, 220 par chemin, 12 composants. Deux noms qui diffèrent seulement par la casse ou la représentation d’un accent entrent en conflit. Évitez les [noms réservés](/fr/reference/names-and-addresses/#noms-portables).
3. Vérifiez les limites de 256 éléments, dossiers du ZIP compris, 16 Mio compressés et 64 Mio décompressés.
4. Comparez [le manifeste](#manifeste) et [la configuration](#configuration-du-site). Si la console demande une mise à jour, vérifiez la version minimale du moteur avant de recommencer l’insertion.

La lecture de l’étiquette ne lance aucun plugin. L’installation vérifie que le ZIP n’a pas changé entre la lecture et la création du dossier. [Testez ensuite le site](/fr/developers/cartridge/#tester-comme-un-destinataire) avant de le diffuser.
