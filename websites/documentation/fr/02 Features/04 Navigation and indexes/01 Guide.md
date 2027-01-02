# Organiser le menu et les index

Le **menu** donne accès aux différentes parties de votre site. L’**[index](/fr/reference/glossary/#index)** d’une collection est la page qui présente ses entrées.

Dans **Mon site**, le menu de la page d’accueil contient un lien **Ma collection**. Cliquez dessus pour ouvrir l’index de cette collection. Vous y trouverez un lien par entrée.

## Présenter une collection

Un index peut avoir ses propres [blocs](/fr/reference/glossary/#bloc). Pour afficher un texte avant la liste des entrées, créez un dossier `index` dans `Ma collection` et ajoutez-y le fichier `01 Introduction.md`.

```md
Cliquez sur le titre d’une entrée pour lire son contenu.
```

<figure class="example">
  <div class="files"><b>Ma collection</b><span class="folder new">index</span><span class="inside">01 Introduction.md</span><span class="folder">01 Mon entrée</span></div>
  <div class="paper"><b>Ma collection</b><span>Cliquez sur le titre d’une entrée pour lire son contenu.</span><span class="sample-link">Mon entrée</span></div>
  <figcaption>Le texte appartient à l’index de Ma collection. La liste contient toujours une seule entrée.</figcaption>
</figure>

Le nom de dossier `index` est réservé. C’est son emplacement qui indique à quelle page ses blocs appartiennent.

- `index/01 Accueil.md` fournit le texte de la page d’accueil.
- `Ma collection/index/01 Introduction.md` fournit le texte de l’index de **Ma collection**.

Le [thème](/fr/reference/glossary/#theme) choisit où afficher ces blocs sur chaque page.

> [!CHECK]
> La liste a disparu ? Si vous placez `01 Introduction.md` directement dans `Ma collection`, webette lit ce dossier comme une entrée. Déplacez le fichier dans `Ma collection/index`.

## Choisir les liens du menu

Avec un menu automatique, webette reprend l’organisation de vos dossiers. Le thème choisit combien de niveaux afficher. Celui de **Mon site** affiche le premier niveau à l’accueil.

- Pour créer une collection, ajoutez un dossier à côté de `Ma collection`. Donnez-lui le nom de votre choix et [créez une première entrée](/fr/cookbook/write-a-first-post/#creer-une-deuxieme-entree) à l’intérieur. Le menu proposera un lien vers cette nouvelle collection.
- Pour ajouter un lien **Contact** à côté de **Ma collection**, créez [l’entrée Contact](/fr/concept/everything-is-a-folder/#creer-une-page-de-contact) directement dans le dossier du site.
- Pour afficher un autre titre, ajoutez [`name.webt`](/fr/features/names-and-descriptions/#changer-le-titre) dans le dossier d’une entrée ou d’une collection.
- Pour retirer une entrée des listes tout en gardant sa page accessible par son adresse, ajoutez [`unlisted.webt`](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) dans son dossier.

## Choisir soi-même l’ordre des liens

Par défaut, le numéro au début du nom d’un dossier fixe sa position dans la liste. Par exemple, `01 Mon entrée` précède `02 Mon autre entrée`.

Si votre thème utilise un [plan de navigation](/fr/reference/navigation-plans/), vous pouvez choisir les liens et leur ordre dans `navigation.webt`. Pour présenter quelques liens dans un bloc de texte, vous pouvez aussi [créer une liste de lecture](/fr/cookbook/make-a-reading-list/).

Une entrée marquée `unlisted.webt` disparaît aussi d’un plan manuel, sauf si le plan [autorise les entrées non listées](/fr/reference/navigation-plans/#options-et-filtres). Les liens que vous écrivez dans un bloc de texte restent en place.
