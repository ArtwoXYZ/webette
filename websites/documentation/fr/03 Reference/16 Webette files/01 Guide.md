# Fichiers .webt

Le nom d’un fichier `.webt` indique à webette comment le lire. Placez-le dans le dossier auquel il s’applique. Un fichier **vide** suffit pour signaler un brouillon. Pour donner un **titre** à une entrée, il faut écrire ce titre dans le fichier.

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Texte.md</span><span class="new">name.webt</span></div>
  <div class="paper"><b>Mes premiers semis</b><span>J’ai réservé un coin de la cuisine pour mes semis.</span></div>
  <figcaption>Le titre est lu dans name.webt. Le paragraphe est un bloc de texte.</figcaption>
</figure>

## name.webt

Dans une entrée ou une collection, donne un titre à afficher. Écrivez le titre seul, par exemple `Mes premiers semis`. Le champ `displayName` reçoit cette valeur. Le nom du dossier et son adresse restent inchangés.

[Différence entre le nom et le titre](/fr/features/names-and-descriptions/#changer-le-titre).

## description.webt

Dans une entrée ou une collection, contient un résumé en texte brut. Le thème peut utiliser le champ `description` dans une liste, sur la page elle-même ou dans ses métadonnées.

## tag.webt

Dans une entrée, écrivez un tag par ligne. webette enlève les espaces au début et à la fin de chaque ligne, écarte les lignes vides et ne garde qu’une fois chaque valeur.

Écrivez `semis` si vous voulez le tag « semis ». Ici, un `#` ferait partie du tag. [Utiliser les tags](/fr/features/tags-and-dates/#associer-un-tag-a-une-entree).

## draft.webt

Dans une entrée, ce fichier vide signale un brouillon. Une génération destinée aux visiteurs écarte l’entrée. L’aperçu peut [inclure les brouillons](/fr/reference/site-settings/#apercu).

## unlisted.webt

Ce fichier vide agit sur les listes. Son effet dépend du dossier où vous le placez.

- **Dans une entrée**, la page reste accessible par son adresse. Elle disparaît de l’index automatique, des listes de tags et du sitemap.
- **Dans une collection**, la collection disparaît des listes automatiques. Son adresse affiche le layout `accessForbidden` à la place de l’index. On peut toujours ouvrir les entrées publiées par leur adresse.

Un lien écrit à la main reste en place. [Voir un exemple sur une entrée](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse).

## ignore.webt

Dans une entrée, nommez les blocs à écarter de la liste `blocks` utilisée par le template. Chaque ligne doit correspondre au nom exact d’un fichier ou d’un dossier, numéro et extension compris.

```text
02 Photo.jpg
03 Autre photo.jpg
```

Pour vous rappeler pourquoi vous avez écarté ces deux photos, vous pouvez ajouter une ligne de commentaire, par exemple `# En attente des légendes`. Dans `ignore.webt`, webette saute les lignes vides et celles qui commencent par `#`. Il traite `*` comme un caractère ordinaire.

Le moteur peut toujours copier un média ou le retrouver dans [une référence](/fr/features/reuse-a-block/). [Écarter un bloc de l’affichage](/fr/features/draft-ignore-and-unlisted/#ecarter-un-bloc) ne protège pas le fichier.

## navigation.webt et reference.webt

Ces deux fichiers ont une position parmi les blocs. Vous pouvez les numéroter.

- `01 navigation.webt` fournit un [plan de navigation](/fr/reference/navigation-plans/) que le thème peut afficher.
- `03 reference.webt` [réutilise un bloc](/fr/features/reuse-a-block/#comme-bloc-independant) à la troisième place si les deux autres portent les numéros `01` et `02`.

## Fichiers lus par un plugin

Un plugin peut définir ses propres fichiers. Par exemple, `created.webt` et `updated.webt` servent au [plugin de dates](/fr/features/tags-and-dates/#fixer-une-date). Avant de les ajouter, vérifiez que le site charge ce plugin.
