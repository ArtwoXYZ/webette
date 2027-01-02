# Créer une cartouche

Vous allez réunir dans un fichier ZIP les textes de **Mon site**, le thème et le [plugin de temps de lecture](/fr/developers/plugin/#tester-le-plugin) que vous venez d’écrire. Ce ZIP sera votre première **[cartouche](/fr/reference/glossary/#cartouche)**.

Chaque personne qui insérera la cartouche **Mon site avec plugin** dans la console webette obtiendra sa propre copie du site. Elle pourra modifier les entrées, les blocs et le thème.

## Préparer le dossier

Dupliquez le dossier de votre site pour pouvoir préparer la cartouche sans modifier l’original. Dans cet exemple, nous appellerons la copie **`mon-site-partage`**.

<figure class="walk">
  <ol>
    <li><b>mon-site</b>Votre travail<small>À conserver</small></li>
    <li><b>mon-site-partage</b>La copie à préparer<small>Source du ZIP</small></li>
    <li><b>mon-site-copie</b>Le site du destinataire<small>Créé à la fin du test</small></li>
  </ol>
</figure>

> [!WARNING]
> Le destinataire recevra **même les brouillons**. Dans `mon-site-partage`, retirez les entrées privées avec tous leurs blocs, les notes et les photos que vous voulez garder pour vous. Marquer une entrée comme brouillon ne retire aucun fichier du ZIP.

Si vous avez personnalisé le site dans l’application, vérifiez [les réglages à transmettre](/fr/reference/site-settings/#ou-sont-enregistres-mes-choix). Retirez `webette.settings.json` de la copie. Gardez le thème et le plugin à leur place.

Voici les fichiers à ajouter dans `mon-site-partage`. Pour les commandes, gardez votre terminal ouvert dans le [dépôt `webette`](/fr/developers/first-site/#installer-le-moteur).

```text
mon-site-partage/
├── _starter/
│   ├── manifest.json
│   └── label.png
├── _guide/
│   └── fr/
│       └── 01 Accueil.md
├── README.md
├── LICENSE.txt
└── NOTICE.txt
```

## Décrire la cartouche

Créez `_starter`. Enregistrez [l’étiquette de l’exemple](/assets/downloads/label-plugin-fr.png) dans ce dossier sous le nom `label.png`. Pour la vôtre, prenez une capture de votre site, idéalement de 880 × 580 pixels.

Le **[manifeste](/fr/reference/glossary/#manifeste)** décrit la cartouche. L’application affiche `name` sur l’étiquette. Le site conserve son propre titre, `title`.

Ici, le site utilise le plugin `reading-time`. On choisit donc le format 2 et on inscrit cet identifiant dans `plugins`.

**`_starter/manifest.json`**

```json
{
  "format": 2,
  "id": "mon-site",
  "name": "Mon site avec plugin",
  "description": "Le temps de lecture de chaque entrée apparaît sous son titre.",
  "author": "webette",
  "license": "Apache-2.0 + CC BY 4.0",
  "webette": "2026.10.0",
  "label": "_starter/label.png",
  "preview": "_starter/label.png",
  "title": "Mon site",
  "lang": "fr",
  "plugins": [
    "reading-time"
  ]
}
```

`webette` indique la **version minimale du moteur** avec laquelle vous avez vérifié la cartouche. La commande `bun run packages/engine/src/cli.ts --version` donne celle du dépôt. Recopiez les trois nombres, sans `v`. Le numéro à quatre parties de **Webette Nightly** désigne l’application. Les deux peuvent être différents.

Pour les textes, les images et le thème de la leçon sur les templates, utilisez le [format 1](/fr/reference/cartridge-format/#choisir-le-format). Ce format accepte aussi [les scripts du thème](/fr/reference/cartridge-format/#partager-un-site-sans-plugin) placés dans son dossier d’assets. Adaptez l’identifiant, l’auteur, les titres et les licences aux fichiers distribués.

## Guider la première modification

Le README est visible dans le dossier décompressé. Pour l’exercice, copiez aussi `LICENSE` et `NOTICE` du dépôt webette dans `mon-site-partage` en les renommant `LICENSE.txt` et `NOTICE.txt`.

Dans `NOTICE.txt`, ajoutez l’adresse du fichier `LICENSING.md` cité à la fin. Les destinataires pourront ainsi consulter les licences sans avoir le dépôt.

```text
https://tangled.org/artwo.xyz/webette/blob/main/LICENSING.md
```

**`README.md`**

```md
# Mon site

Ouvrez ce dossier dans webette. Cliquez sur **Test**, puis sur **Site web**.
Dans votre navigateur, ouvrez **Ma collection**, puis **Mon entrée**.

Pour modifier le bloc de texte de cette entrée, ouvrez
`Ma collection/01 Mon entrée/01 Texte.md` et changez une phrase.
Enregistrez le fichier pour voir le résultat dans le navigateur.

Vous choisissez les noms de vos collections et de vos entrées.
Ici, le dossier `index` est réservé aux blocs de la page d’accueil.

Code sous Apache-2.0. Exemple et étiquette par webette
sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
[Manuel](https://doc.webette.org/fr/)
```

L’application lit chaque page de `_guide` dans **Réglages → Guide du site**. Le premier titre nomme la page. Écrivez le reste en texte simple. Le guide reste dans le projet lorsque vous publiez le site.

**`_guide/fr/01 Accueil.md`**

```md
# Changer la phrase d’accueil

Cliquez sur Test, puis sur Site web pour afficher la page d’accueil.
Dans la console, cliquez sur Dossier. Ouvrez index, puis 01 Accueil.md.
Modifiez la phrase de bienvenue et enregistrez le fichier.
Votre nouvelle phrase apparaît dans le navigateur.
```

Vous pouvez ajouter [une autre page ou une traduction](/fr/reference/cartridge-format/#guide-du-site).

## Vérifier la configuration

Si vous avez suivi la [leçon sur les plugins](/fr/developers/plugin/#activer-le-plugin), votre fichier `webette.config.ts` est déjà prêt. Vérifiez les trois points suivants avant de partager un autre site.

1. Après `export default`, écrivez un objet JSON avec les clés et les chaînes entre guillemets doubles. L’application peut ainsi lire la configuration sans l’exécuter.
2. Faites correspondre `site.title` et `site.lang` au manifeste. Listez les plugins dans le même ordre. Ici, le chemin `_plugins/reading-time/reading-time.js` dans la configuration correspond à l’identifiant `reading-time` dans le manifeste.
3. Vérifiez les fichiers de votre thème. Avec `"root": "_templates"` et `"layout": "layout/entry.hbs"`, la cartouche doit contenir `_templates/layout/entry.hbs`.

Pour afficher une configuration possible à partir de votre manifeste, indiquez le chemin de la copie à la place de `/chemin/vers/mon-site-partage`. Cette commande laisse vos fichiers intacts.

```sh
bun run scripts/pack-cartridge.ts "/chemin/vers/mon-site-partage" --config
```

Vous pouvez choisir [vos noms de templates, vos réglages d’images et vos options de plugins](/fr/reference/cartridge-format/#configuration-du-site).

## Créer le ZIP

Indiquez d’abord le chemin de la copie, puis celui du ZIP à créer. Choisissez un nom de fichier disponible en dehors du dossier à compresser.

```sh
bun run scripts/pack-cartridge.ts "/chemin/vers/mon-site-partage" "/chemin/vers/mon-site-partage.zip"
```

Cette commande vérifie la configuration et l’[en-tête du README de chaque plugin](/fr/developers/plugin/#decrire-le-plugin). Elle teste ensuite le ZIP avec le lecteur de l’application, sans lancer les plugins.

Le script saute les dossiers `_public`, les noms commençant par un point et ceux qui finissent par `.log`. Il refuse `webette.settings.json` à la racine. Si vous avez choisi un autre dossier de sortie, écartez-le vous-même de la copie.

**Avant de transmettre le ZIP**, ouvrez-le et inspectez son contenu. Vous devez retrouver `_templates`, `_plugins/reading-time` et les blocs à modifier. Vérifiez aussi les fichiers que le thème n’affiche jamais.

[Diagnostiquer une cartouche refusée](/fr/reference/cartridge-format/#zip-refuse).

## Tester comme un destinataire

Pour ce dernier test, vous allez utiliser l’application webette. Si vous avez suivi le parcours uniquement dans le terminal, [installez Webette Nightly](/fr/features/console/#installer-webette-nightly) et ouvrez-la.

1. Dans Webette Nightly, choisissez **Dossier → Insérer une cartouche…**. Sélectionnez `mon-site-partage.zip` puis cliquez sur **Insérer**.
2. Sous **Plugins inclus**, vérifiez que la liste contient `reading-time`. Les plugins s’exécutent sur votre ordinateur. Si vous connaissez et acceptez tout le code de la cartouche, cliquez sur **Faire confiance**. Sinon, choisissez **Éjecter**.
3. Nommez le dossier `mon-site-copie` et cliquez sur **Choisir l’emplacement…**. Ouvrez **Réglages → Guide du site** et essayez la première modification.
4. Dans l’aperçu, cliquez sur **Ma collection**, puis **Mon entrée**. Vérifiez que le temps de lecture s’affiche sous le titre et que la phrase d’accueil de votre site d’origine, `mon-site`, n’a pas changé.
5. Dans la copie, créez un fichier vide `draft.webt` dans `Ma collection/01 Mon entrée`. Vérifiez que **Brouillon** apparaît dans la liste et en haut de la page de l’entrée. Retirez le fichier pour voir la mention disparaître.

![L’écran de confirmation indique le plugin reading-time et propose Éjecter ou Faire confiance.](block: 02 Trust.jpg)

Pour comparer votre travail avec les fichiers de la leçon, vous pouvez télécharger la [cartouche Mon site avec plugin (ZIP)](/assets/downloads/mon-site-plugin.zip).

Pour diffuser votre cartouche, partagez le ZIP que vous venez de vérifier. Pour partager seulement le plugin, [séparez son dossier](/fr/reference/write-a-plugin/#distribuer-un-plugin).
