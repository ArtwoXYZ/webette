# Organiser le menu et les index

Le **menu** donne accès aux différentes parties du site. L’**[index d’une collection](/fr/reference/glossary/#index)** est la page où l’on retrouve ses entrées.

Par exemple, dans un portfolio, le menu peut contenir un lien « Projets ». La page qui s’ouvre quand on suit ce lien présente la collection et liste les projets.

## Présenter une collection

Pour ajouter une introduction au-dessus de la liste, créez un dossier nommé `index` **dans** la collection. Placez-y un bloc de texte.

<figure class="example">
  <div class="files"><b>Ma collection</b><span class="folder new">index</span><span class="inside">01 Introduction.md</span><span class="folder">01 Mon entrée</span></div>
  <div class="paper"><b>Ma collection</b><span>Je raconte ici ce que je fais pousser dans ma cuisine.</span><span class="sample-link">Mon entrée</span></div>
  <figcaption>Le dossier index apporte du contenu à la page de la collection. Il n’ajoute aucune entrée à la liste.</figcaption>
</figure>

Le texte de `01 Introduction.md` dans cet exemple est le suivant.

```md
Je raconte ici ce que je fais pousser dans ma cuisine.
```

Le nom `index` est réservé. Au premier niveau du site, ce dossier fournit les blocs de l’accueil. Dans une collection, il fournit les blocs de son index. C’est le [thème](/fr/reference/glossary/#theme) qui décide où les afficher.

> [!CHECK]
> La liste a disparu ? Un bloc de texte posé directement dans le dossier de la collection peut en faire une entrée. Déplacez le bloc dans son sous-dossier `index`.

## Choisir les liens du menu

Avec un menu automatique, webette part de l’organisation du site. Le thème choisit combien de niveaux montrer.

- Pour ajouter une page au premier niveau, placez le dossier de l’entrée à côté de vos collections.
- Pour afficher un autre titre, donnez à l’entrée ou à la collection un [fichier name.webt](/fr/features/names-and-descriptions/#changer-le-titre).
- Pour garder une entrée accessible par son adresse tout en la retirant des listes, utilisez [unlisted.webt](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse).

## Choisir soi-même l’ordre des liens

Par défaut, le numéro au début du nom d’un dossier fixe sa position dans la liste. Par exemple, `01 Mon entrée` précède `02 Mon autre entrée`.

Si le thème propose un menu écrit à la main, c’est son [plan de navigation](/fr/reference/navigation-plans/) qui définit les liens et leur ordre. Une autre possibilité consiste à réunir quelques liens choisis dans un bloc de texte.

Une entrée marquée `unlisted.webt` disparaît aussi d’un plan manuel, sauf si le plan [autorise les entrées non listées](/fr/reference/navigation-plans/#options-et-filtres). Les liens que vous écrivez dans un bloc de texte restent en place.
