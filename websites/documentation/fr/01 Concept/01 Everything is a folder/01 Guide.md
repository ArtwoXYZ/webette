# Ajouter une page au menu

Gardez le dossier `mon-site` de la [première leçon](/fr/concept/start/#ouvrir-la-cartouche-du-manuel). Si l’aperçu est arrêté, cliquez sur **Test**, puis sur **Site web**. Sur l’accueil, vous voyez le lien **Articles**. On va ajouter **Ma page** à côté.

## Créer Ma page

1. Cliquez sur **Dossier** pendant le test. Créez un dossier `Ma page` à côté de `Articles` et de `index`.
2. Dans votre éditeur, créez un fichier texte et écrivez la phrase ci-dessous.
3. Enregistrez-le dans `Ma page` sous le nom `01 Texte.md`. Si l’éditeur propose un type de fichier, choisissez **Tous les fichiers** pour éviter qu’il ajoute `.txt`.

```md
Vous pouvez me joindre à bonjour@example.org.
```

Ouvrez **Ma page** depuis l’accueil. Le titre vient du dossier, la phrase vient du fichier. Dans la barre d’adresse, le chemin se termine par `/ma-page/`. Le menu de cette cartouche reprend les noms des dossiers automatiquement.

## Enregistrer le bon fichier

Le nom complet compte. Dans `01 Texte.md`, le `01` donne l’ordre, l’espace sépare le numéro du nom et `.md` indique à webette que vous écrivez en [Markdown](/fr/features/augmented-markdown/#ecrire-du-texte).

Si vous voyez `01 Texte.md.txt`, retirez le `.txt` final. Avec TextEdit, passez en texte brut avant d’enregistrer. Si votre ordinateur masque la fin du nom, consultez les propriétés du fichier. Gardez cette règle pour `description.webt` et `draft.webt` dans les leçons suivantes.

## Lire un chemin

Dans le manuel, `Ma page/01 Texte.md` signifie « ouvrez le dossier Ma page, puis le fichier 01 Texte.md ». On part toujours du **dossier du site**, celui qui contient `webette.config.ts`.

```text
mon-site/
├── index/
│   └── 01 Accueil.md
├── Ma page/
│   └── 01 Texte.md
├── Articles/
│   └── 01 Mon article/
│       └── 01 Texte.md
├── _templates/
└── webette.config.ts
```

Cette vue laisse de côté les fichiers de la cartouche. Les deux fichiers `01 Texte.md` ont le même nom. Chacun appartient à la page qui le contient.

## Une page ou une rubrique ?

- **Ma page** contient directement du texte. C’est une **entrée**, une page avec sa propre adresse. Ajoutez-y un fichier `02 Suite.md`. Son texte vient sous le premier, sur la même page. Chaque fichier forme un **bloc**.
- **Articles** contient des dossiers de pages. C’est une **collection**. L’adresse `/articles/` en donne la liste.
- **index** contient le texte de l’accueil. Pour ajouter une introduction au-dessus de la liste des articles, [créez un index dans Articles](/fr/features/navigation-and-indexes/#introduire-une-rubrique).

> Si un fichier texte se retrouve directement dans `Articles`, la rubrique devient une page et ses sous-dossiers sont regroupés sur cette page. [Rétablir la liste des articles](/fr/features/troubleshooting/#les-articles-sont-sur-une-seule-page).

Vous pouvez maintenant [ajouter un deuxième article](/fr/cookbook/write-a-first-post/#creer-un-deuxieme-article) dans la rubrique existante.
