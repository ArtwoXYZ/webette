# Créer une cartouche

Une **[cartouche](/fr/reference/glossary/#cartouche)** est un fichier ZIP qui contient un site web prêt à modifier. Chaque personne qui l’insère dans la console webette obtient sa propre copie du site.

Vous allez en créer une avec les textes et le thème de **Mon site**, ainsi que le [plugin de temps de lecture](/fr/developers/plugin/#tester-le-plugin) de la leçon précédente. Vous y ajouterez un petit guide pour expliquer comment changer la phrase d’accueil.

## Préparer le dossier

Créez un dossier en dehors de `mon-site` pour y réunir les fichiers à partager. Dans l’exemple, on l’appellera `mon-site-partage`.

Dans `mon-site`, sélectionnez les dossiers `index`, `Ma collection`, `_templates` et `_plugins` ainsi que le fichier `webette.config.ts`. Copiez-les dans `mon-site-partage`.

<figure class="example">
  <div class="files"><b>mon-site</b><span class="folder">index</span><span class="folder">Ma collection</span><span class="folder">_templates</span><span class="folder">_plugins</span><span>webette.config.ts</span><span class="folder">_public</span><span class="folder">.webette</span></div>
  <div class="files"><b>mon-site-partage</b><span class="folder new">index</span><span class="folder new">Ma collection</span><span class="folder new">_templates</span><span class="folder new">_plugins</span><span class="new">webette.config.ts</span></div>
  <figcaption>webette pourra recréer les pages de <code>_public</code> et les fichiers de travail de <code>.webette</code> sur l’autre ordinateur.</figcaption>
</figure>

> [!WARNING]
> Une cartouche contient aussi les fichiers que vos visiteurs ne voient jamais. Si vous avez ajouté des brouillons ou des photos personnelles, retirez-les de `mon-site-partage` avant de continuer.

Pour la suite, travaillez dans `mon-site-partage`. Gardez `webette.config.ts` tel quel. Il indique déjà à webette où trouver le thème et le plugin.

## Décrire la cartouche

Pour présenter votre cartouche dans la console, webette utilise deux fichiers du dossier `_starter`. L’un fournit l’image de l’étiquette, l’autre décrit la cartouche.

1. Dans `mon-site-partage`, créez un dossier nommé `_starter`.
2. <a href="/assets/downloads/label-plugin-fr.png" download="label.png">Téléchargez l’image de l’étiquette</a> et placez le fichier `label.png` dans `_starter`.
3. À côté de `label.png`, créez le **[manifeste](/fr/reference/glossary/#manifeste)** de la cartouche. Nommez-le `manifest.json` et copiez-y le texte ci-dessous.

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

| Dans le manifeste | Dans webette |
| --- | --- |
| `name` | **Mon site avec plugin** apparaît sur l’étiquette. |
| `id` | La console propose `mon-site` comme nom de dossier. Vous pourrez le changer. |
| `title` | La page d’accueil garde le titre **Mon site**. |

Comme **Mon site** utilise un plugin, on a choisi le [format 2](/fr/reference/cartridge-format/#choisir-le-format). Dans `webette.config.ts`, vous aviez indiqué le chemin du fichier `reading-time.js`. Dans le manifeste, on indique seulement l’identifiant du plugin, `reading-time`.

## Guider la première modification

Chaque cartouche doit contenir un fichier `README.md` qui explique comment utiliser le site. Vous avez déjà écrit [celui du plugin](/fr/developers/plugin/#decrire-le-plugin). Laissez-le dans `_plugins/reading-time`.

Dans `mon-site-partage`, créez un **nouveau** fichier `README.md` à côté de `webette.config.ts`.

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

Pour joindre les licences de cet exemple, téléchargez <a href="/assets/downloads/LICENSE.txt" download="LICENSE.txt">LICENSE.txt</a> et <a href="/assets/downloads/NOTICE.txt" download="NOTICE.txt">NOTICE.txt</a>. Placez ces deux fichiers à côté de `README.md`.

Vous pouvez aussi proposer un [guide du site](/fr/reference/cartridge-format/#guide-du-site) dans la console. Sa première page expliquera comment changer la phrase d’accueil.

Dans `mon-site-partage`, créez un dossier `_guide` et un sous-dossier `fr` pour les pages en français. Créez le fichier `01 Accueil.md` dans `fr`.

**`_guide/fr/01 Accueil.md`**

```md
# Changer la phrase d’accueil

Cliquez sur Test, puis sur Site web pour afficher la page d’accueil.
Dans la console, cliquez sur Dossier. Ouvrez index, puis 01 Accueil.md.
Modifiez la phrase de bienvenue et enregistrez le fichier.
Votre nouvelle phrase apparaît dans le navigateur.
```

<figure class="locations">
  <div><span class="folder">index</span><span>01 Accueil.md</span><em>La phrase de bienvenue que vos visiteurs lisent sur le site</em></div>
  <div><span class="folder">_guide</span><span class="folder">fr</span><span>01 Accueil.md</span><em>Les instructions pour la modifier, dans Réglages → Guide du site</em></div>
</figure>

## Créer le ZIP

<details>
  <summary>Vérifier l’emplacement des 18 fichiers de l’exemple</summary>

```text
mon-site-partage/
├── index/
│   └── 01 Accueil.md
├── Ma collection/
│   └── 01 Mon entrée/
│       └── 01 Texte.md
├── _templates/
│   ├── assets/
│   │   └── style.css
│   ├── layout/
│   │   ├── entry.hbs
│   │   ├── index.hbs
│   │   ├── not-found.hbs
│   │   └── access-forbidden.hbs
│   ├── partial/
│   │   └── blocks.hbs
│   └── wrapper/
│       └── wrapper.hbs
├── _plugins/
│   └── reading-time/
│       ├── README.md
│       └── reading-time.js
├── webette.config.ts
├── _starter/
│   ├── label.png
│   └── manifest.json
├── README.md
├── LICENSE.txt
├── NOTICE.txt
└── _guide/
    └── fr/
        └── 01 Accueil.md
```

</details>

Revenez au terminal ouvert dans le dossier [`webette`](/fr/developers/first-site/#installer-le-moteur). Dans la commande ci-dessous, remplacez les deux chemins entre guillemets.

- Le premier mène au dossier `mon-site-partage` que vous venez de préparer.
- Le second indique où créer `mon-site-partage.zip`. Choisissez un nom de fichier disponible en dehors de ce dossier.

```sh
bun run scripts/pack-cartridge.ts "/chemin/vers/mon-site-partage" "/chemin/vers/mon-site-partage.zip"
```

webette vérifie la configuration du site, les fichiers du thème et ceux du plugin. En cas d’erreur, le terminal indique [ce qui empêche la création du ZIP](/fr/reference/cartridge-format/#zip-refuse).

Si tout va bien, vous y lirez **Mon site avec plugin**, puis `18 files` et le chemin du ZIP. Ouvrez-le pour vérifier ce que vous allez envoyer. Vous devez voir `webette.config.ts` dès l’ouverture.

## Essayer la cartouche

Pour essayer votre cartouche, il vous faut l’application [Webette Nightly](/fr/features/console/#installer-webette-nightly). Dans la console, choisissez **Dossier → Insérer une cartouche…** et sélectionnez le ZIP que vous venez de créer.

Vous retrouvez **Mon entrée** sur l’étiquette, avec le nom **Mon site avec plugin**. Cliquez sur **Insérer**. La console vous indique quel plugin s’exécutera sur votre ordinateur.

![La cartouche porte le nom Mon site avec plugin. La console affiche reading-time sous Plugins inclus.](block: 02 Trust.jpg)

Vous avez écrit `reading-time` dans la leçon précédente. Pour cette cartouche, cliquez sur **Faire confiance**. Si vous recevez une cartouche dont vous ne connaissez pas la provenance, choisissez **Éjecter**.

Remplacez le nom de dossier proposé par `mon-site-copie`. Cliquez sur **Choisir l’emplacement…** et indiquez où créer ce nouveau site.

1. Ouvrez **Réglages → Guide du site**. Cliquez sur **Changer la phrase d’accueil** pour lire les instructions que vous venez d’écrire.
2. Suivez-les pour remplacer « Bienvenue sur mon site. » par « Bienvenue sur ma copie. » Vérifiez que la nouvelle phrase apparaît dans votre navigateur.
3. Cliquez sur **Ma collection**, puis **Mon entrée**. La mention **1 min de lecture** sous le titre confirme que le plugin fonctionne.

Ouvrez maintenant `index/01 Accueil.md` dans votre dossier d’origine, `mon-site`. Vous y lirez toujours « Bienvenue sur mon site. »

<details>
  <summary>Vérifier aussi l’affichage des brouillons</summary>

Dans `mon-site-copie`, créez un fichier vide `draft.webt` dans `Ma collection/01 Mon entrée`. Pendant **Test**, la mention **Brouillon** doit apparaître dans la liste des entrées et en haut de la page de **Mon entrée**. Retirez le fichier pour voir la mention disparaître.

</details>

Votre cartouche est prête ! Vous pouvez envoyer `mon-site-partage.zip` à la personne de votre choix ou [télécharger la cartouche du manuel (ZIP)](/assets/downloads/mon-site-plugin.zip) pour la comparer à la vôtre.
