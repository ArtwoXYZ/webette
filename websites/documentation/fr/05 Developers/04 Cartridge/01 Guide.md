# Créer une cartouche

Une [cartouche](/fr/reference/glossary/#cartouche) donne à quelqu’un **le site à modifier**. On y met les textes, le [thème](/fr/reference/glossary/#theme) et les plugins dont le thème a besoin. Pour donner à lire le résultat en ligne, utilisez plutôt [la copie pour un hébergeur](/fr/cookbook/publish-a-folder/#preparer-une-copie).

## Préparer le dossier

Partez de `mon-site` avec son [plugin de temps de lecture](/fr/developers/plugin/#tester-le-plugin). Vous pouvez aussi [récupérer l’exemple terminé](/assets/downloads/mon-site-plugin.zip) et comparer les fichiers. Les commandes se lancent depuis le [dépôt webette](/fr/developers/first-site/#installer-le-moteur), à côté de `mon-site`.

> [!WARNING]
> Le ZIP contient aussi les brouillons, les notes privées et les photos qui n’apparaissent pas sur le site. Travaillez sur une copie et retirez ce que vous ne voulez pas distribuer. Supprimez aussi `webette.settings.json` de la copie.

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

Le **[manifeste](/fr/reference/glossary/#manifeste)** décrit la cartouche. La console affiche `name` sur l’étiquette. Le site conserve son propre titre, `title`.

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

Pour une cartouche sans plugin, utilisez le [format 1](/fr/reference/cartridge-format/#choisir-le-format). Dans votre propre manifeste, changez l’identifiant, l’auteur, les titres et les licences pour correspondre à ce que vous distribuez.

## Guider la première modification

Le README est visible dans le dossier décompressé. Pour l’exercice, copiez aussi `LICENSE` et `NOTICE` du dépôt webette dans `mon-site` en les renommant `LICENSE.txt` et `NOTICE.txt`.

**`README.md`**

```md
# Mon site

Ouvrez le dossier dans webette. Cliquez sur **Test** puis **Site web**.
Le bloc de texte de l’entrée s’appelle `01 Texte.md`.
Ouvrez `Ma collection/01 Mon entrée/01 Texte.md` et modifiez le texte.
Les noms `Ma collection` et `Mon entrée` sont des exemples.
Vous pouvez les changer en renommant les dossiers.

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

Si vous avez suivi la [leçon sur les plugins](/fr/developers/plugin/#activer-le-plugin), votre fichier `webette.config.ts` est déjà prêt. Vérifiez les trois points suivants avant de partager un autre site.

1. Après `export default`, écrivez un objet JSON avec les clés et les chaînes entre guillemets doubles. La console peut ainsi lire la configuration sans l’exécuter.
2. Faites correspondre `site.title` et `site.lang` au manifeste. Listez les plugins dans le même ordre. Ici, le chemin `_plugins/reading-time/reading-time.js` dans la configuration correspond à l’identifiant `reading-time` dans le manifeste.
3. Vérifiez les fichiers de votre thème. Avec `"root": "_templates"` et `"layout": "layout/entry.hbs"`, la cartouche doit contenir `_templates/layout/entry.hbs`.

Pour partir d’un exemple, cette commande lit votre manifeste et affiche une configuration possible. Elle ne modifie aucun fichier.

```sh
bun run scripts/pack-cartridge.ts ../mon-site --config
```

Vous pouvez choisir [vos noms de templates, vos réglages d’images et vos options de plugins](/fr/reference/cartridge-format/#configuration-du-site).

## Créer le ZIP

```sh
bun run scripts/pack-cartridge.ts ../mon-site ../mon-site.zip
```

Cette commande vérifie la configuration et l’[en-tête du README de chaque plugin](/fr/developers/plugin/#decrire-le-plugin). Elle teste ensuite le ZIP avec le lecteur de la console, sans lancer les plugins.

Si la cartouche est acceptée, elle écrit `mon-site.zip` à côté de `mon-site`. Si le fichier existe, donnez un autre nom au ZIP.

[Diagnostiquer une cartouche refusée](/fr/reference/cartridge-format/#zip-refuse).

## Tester comme un destinataire

1. Dans Webette Nightly, choisissez **Dossier → Insérer une cartouche…**. Sélectionnez votre ZIP puis cliquez sur **Insérer**.
2. Sous **Plugins inclus**, vérifiez que la liste contient `reading-time`. Les plugins s’exécutent sur votre ordinateur. Si vous connaissez et acceptez tout le code de la cartouche, cliquez sur **Faire confiance**. Sinon, choisissez **Éjecter**.
3. Nommez le dossier `mon-site-copie` et cliquez sur **Choisir l’emplacement…**. Ouvrez **Réglages → Guide du site** et essayez la première modification.
4. Dans **Test → Site web → Ma collection → Mon entrée**, vérifiez que le temps de lecture est présent. Vérifiez aussi que la phrase d’accueil de `mon-site` n’a pas changé.

![L’écran de confirmation indique le plugin reading-time et propose Éjecter ou Faire confiance.](block: 02 Trust.jpg)

Vous avez maintenant deux projets indépendants. Pour diffuser votre cartouche, partagez le ZIP que vous venez de vérifier. Pour partager seulement le plugin, [séparez son dossier](/fr/reference/write-a-plugin/#distribuer-un-plugin).
