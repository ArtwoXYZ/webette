## Installer le moteur

Tous les fichiers de votre site sont prêts. Vous allez maintenant utiliser le [moteur](/fr/reference/glossary/#moteur) de webette pour en faire des pages HTML.

Installez [Git](https://git-scm.com/install/) et [Bun](https://bun.sh/docs/installation). Ouvrez un terminal à l’endroit où vous souhaitez télécharger webette, en dehors du dossier de votre site. Exécutez ces commandes dans l’ordre.

```sh
git clone https://tangled.org/artwo.xyz/webette
cd webette
bun install --frozen-lockfile
bun run packages/engine/src/cli.ts --version
```

La première commande télécharge le moteur dans un dossier `webette`. La dernière affiche sa version. Gardez le terminal ouvert dans `webette` pour la suite du parcours.

## Générer le site

<details>
  <summary>Vérifier l’emplacement des huit fichiers de mon-site</summary>

```text
mon-site/
├── index/
│   └── 01 Accueil.md
├── Ma collection/
│   └── 01 Mon entrée/
│       └── 01 Texte.md
├── _templates/
│   ├── layout/
│   │   ├── entry.hbs
│   │   ├── index.hbs
│   │   ├── not-found.hbs
│   │   └── access-forbidden.hbs
│   └── wrapper/
│       └── wrapper.hbs
└── webette.config.ts
```

</details>

Pour [générer le site](/fr/reference/command-line/#generer-le-site), lancez la commande `build`. Remplacez `/chemin/vers/mon-site` par le chemin du dossier qui contient `webette.config.ts`. Gardez les guillemets si le chemin contient des espaces.

```sh
bun run packages/engine/src/cli.ts build "/chemin/vers/mon-site"
```

Ouvrez `mon-site`. webette y a créé un dossier `_public` qui contient les trois pages du site et une page d’erreur, `404.html`.

| Dans `_public` | Page | Layout utilisé |
| --- | --- | --- |
| `index.html` | Accueil | `index.hbs` |
| `ma-collection/index.html` | Ma collection | `index.hbs` |
| `ma-collection/mon-entree/index.html` | Mon entrée | `entry.hbs` |

> [!CHECK]
> Si la génération échoue, vérifiez [le dossier du terminal](/fr/reference/command-line/#choisir-le-dossier) et [les cinq chemins de templates](/fr/features/troubleshooting/#un-template-est-introuvable).

## Parcourir le site

Dans le même terminal, lancez l’aperçu avec le même chemin.

```sh
bun run packages/engine/src/cli.ts serve "/chemin/vers/mon-site" --port 0
```

1. Ouvrez l’adresse indiquée dans le terminal. Vérifiez que la phrase « Bienvenue sur mon site. » s’affiche sous le titre **Mon site**.
2. Cliquez sur **Ma collection** pour voir la liste des entrées.
3. Cliquez sur **Mon entrée**. Vous retrouvez vos deux paragraphes et l’intertitre. Dans le dernier paragraphe, les mots « en gras » apparaissent en caractères gras.

Arrêtez l’aperçu avec **Ctrl+C**. Dans la [leçon suivante](/fr/concept/the-webette-model/), vous allez suivre le texte de `01 Texte.md` jusque dans la page HTML.
