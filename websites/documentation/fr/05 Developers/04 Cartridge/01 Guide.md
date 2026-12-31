# Créer une cartouche

Une cartouche donne à quelqu’un **le site à modifier**. On y met les textes, le thème et les plugins dont le thème a besoin. Pour donner à lire le résultat en ligne, utilisez plutôt [la copie pour un hébergeur](/fr/cookbook/publish-a-folder/#preparer-une-copie).

## Préparer le dossier

Partez de `mon-site` avec son [plugin de temps de lecture](/fr/developers/plugin/#tester-le-plugin). Vous pouvez aussi [récupérer l’exemple terminé](/assets/downloads/mon-site-plugin.zip) et comparer les fichiers. Les commandes se lancent depuis le [dépôt webette](/fr/developers/first-site/#installer-le-moteur), à côté de `mon-site`.

Travaillez sur une copie qui ne contient que ce que vous voulez distribuer. Un brouillon, une note privée ou une photo hors menu peut finir dans le ZIP. Retirez aussi les réglages personnels `webette.settings.json` de la copie.

Gardez le thème et le plugin à leur place. Voici les fichiers à ajouter.

```text
mon-site/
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

Créez `_starter`. Enregistrez [l’étiquette de l’exemple](/assets/downloads/label-fr.png) dans ce dossier sous le nom `label.png`. Pour la vôtre, prenez une capture de votre site, idéalement de 880 × 580 pixels.

Le **manifeste** décrit ce que la console affichera. `name` nomme la cartouche et `title` le site. `format: 2` permet d’inclure des plugins. Pour chaque identifiant de `plugins`, la console attend le fichier `_plugins/identifiant/identifiant.js`.

**`_starter/manifest.json`**

```json
{
  "format": 2,
  "id": "mon-site",
  "name": "Mon site avec plugin",
  "description": "Un site d’articles qui indique le temps de lecture.",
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

Pour une cartouche sans plugin, utilisez le [format 1](/fr/reference/cartridge-format/#choisir-le-format). Dans votre propre manifeste, changez l’identifiant, l’auteur, les titres et les licences pour correspondre à ce que vous distribuez.

## Guider la première modification

Le README est visible dans le dossier décompressé. Pour l’exercice, copiez aussi `LICENSE` et `NOTICE` du dépôt webette dans `mon-site` en les renommant `LICENSE.txt` et `NOTICE.txt`.

**`README.md`**

```md
# Mon site

Ouvrez le dossier dans webette. Cliquez sur **Test** puis **Site web**.
Modifiez le texte dans `Articles/01 Mon article/01 Texte.md`.

Code sous Apache-2.0. Exemple et étiquette par webette
sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
[Manuel](https://doc.webette.org/fr/)
```

La console lit chaque page de `_guide` dans **Réglages → Guide du site**. Le premier titre nomme la page. Écrivez le reste en texte simple. Le guide reste dans le projet lorsque vous publiez le site.

**`_guide/fr/01 Accueil.md`**

```md
# Changer la phrase d’accueil

Lancez Test et ouvrez Site web.
Cliquez sur Dossier. Ouvrez index, puis 01 Accueil.md.
Remplacez la première phrase et enregistrez.
Retrouvez votre phrase dans le navigateur.
```

Vous pouvez ajouter [une autre page ou une traduction](/fr/reference/cartridge-format/#guide-du-site).

## Vérifier la configuration

Pour une cartouche, la console compare le contenu de `webette.config.ts` à une version standard déduite du manifeste. Même une différence d’indentation compte. Cette commande affiche le fichier attendu sans rien modifier.

```sh
bun run scripts/pack-cartridge.ts ../mon-site --config
```

Si vous avez repris [la config du plugin](/fr/developers/plugin/#activer-le-plugin), elle correspond déjà. Sinon, comparez les deux fichiers avant toute modification. Si votre site dépend d’options absentes de [la configuration standard](/fr/reference/cartridge-format/#configuration-du-site), conservez votre dossier d’origine. Testez les adaptations dans la copie.

## Créer le ZIP

```sh
bun run scripts/pack-cartridge.ts ../mon-site ../mon-site.zip
```

Cette commande vérifie la configuration et l’[en-tête du README de chaque plugin](/fr/developers/plugin/#decrire-le-plugin). Elle teste ensuite le ZIP avec le lecteur de la console, sans lancer les plugins. Si la cartouche est acceptée, elle écrit `mon-site.zip` à côté de `mon-site`. Si le fichier existe, donnez un autre nom au ZIP. [Diagnostiquer une cartouche refusée](/fr/reference/cartridge-format/#zip-refuse).

## Tester comme un destinataire

1. Dans Webette Nightly, choisissez **Dossier → Insérer une cartouche…**. Sélectionnez votre ZIP puis cliquez sur **Insérer**.
2. Vérifiez que la liste contient `reading-time`. Les plugins s’exécutent sur votre ordinateur. Si vous connaissez et acceptez tout le code de la cartouche, cliquez sur **Faire confiance**. Sinon, choisissez **Éjecter**.
3. Nommez le dossier `mon-site-copie` et cliquez sur **Choisir l’emplacement…**. Ouvrez **Réglages → Guide du site** et essayez la première modification.
4. Dans **Test → Site web → Articles → Mon article**, vérifiez que le temps de lecture est présent. Vérifiez aussi que la phrase d’accueil de `mon-site` n’a pas changé.

![L’écran de confirmation indique le plugin reading-time et propose Éjecter ou Faire confiance.](block: 02 Trust.jpg)

Vous avez maintenant deux projets indépendants. Pour diffuser votre cartouche, partagez le ZIP que vous venez de vérifier. Pour partager seulement le plugin, [séparez son dossier](/fr/reference/write-a-plugin/#distribuer-un-plugin).
