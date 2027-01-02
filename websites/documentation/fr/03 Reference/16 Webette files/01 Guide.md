# Fichiers .webt

Les fichiers `.webt` donnent des indications à webette. Leur nom est réservé à un usage précis. Placez-les dans le dossier auquel ils s’appliquent. Par exemple, dans le dossier d’une entrée, `name.webt` contient le titre à afficher et `draft.webt`, même vide, signale un brouillon.

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Texte.md</span><span class="new">name.webt</span></div>
  <div class="paper"><b>Mettre du texte en gras</b><span>Pour modifier ce texte, ouvrez le fichier 01 Texte.md.</span></div>
  <figcaption>Le titre vient de name.webt. Le paragraphe vient du bloc 01 Texte.md.</figcaption>
</figure>

## name.webt

Dans le dossier d’une entrée ou d’une collection, écrivez le titre seul, par exemple `Mettre du texte en gras`. webette enregistre ce titre dans le champ `displayName`. Le nom du dossier et l’adresse de la page restent inchangés.

[Différence entre le nom et le titre](/fr/features/names-and-descriptions/#changer-le-titre).

## description.webt

Ce fichier contient le résumé d’une entrée ou d’une collection en texte brut. Le thème peut utiliser le champ `description` dans une liste, sur la page elle-même ou dans ses métadonnées.

## tag.webt

Le nom s’écrit **au singulier**. Si vous appelez le fichier `tags.webt`, webette l’ignore. Il n’ajoute ni tag ni bloc à l’entrée.

Dans une entrée, écrivez un tag par ligne. webette enlève les espaces au début et à la fin de chaque ligne, écarte les lignes vides et ne garde qu’une fois chaque valeur.

Pour obtenir le tag **texte**, écrivez `texte` seul. Si vous écrivez `#texte`, le `#` fera partie du tag. [Utiliser les tags](/fr/features/tags-and-dates/#associer-un-tag-a-une-entree).

## draft.webt

Pour garder deux entrées en brouillon, placez un fichier `draft.webt` dans **chacune**. Le mettre une seule fois dans le dossier de leur collection n’a aucun effet sur les entrées.

Laissez le fichier vide. L’aperçu peut [inclure les brouillons](/fr/reference/site-settings/#apercu). **Générer** les écarte.

## unlisted.webt

Ce fichier vide agit sur les listes. Son effet dépend du dossier où vous le placez.

- **Dans une entrée**, la page reste accessible par son adresse. Elle disparaît de l’index automatique, des listes de tags et du sitemap.
- **Dans une collection**, le retrait des listes s’étend aux sous-collections et à leurs entrées. Les entrées publiées restent accessibles par leur adresse, mais disparaissent aussi des pages de tags et du sitemap.

À l’adresse d’une collection ainsi masquée, webette génère le layout `accessForbidden` au lieu de la liste. Le serveur peut renvoyer le statut HTTP `200` en affichant « Accès refusé ». Le layout détermine le contenu de la page. Seul le serveur choisit le statut HTTP.

Un lien [écrit dans un texte](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) reste en place. Une entrée nommée dans `navigation.webt` passe par les [filtres du menu](/fr/reference/navigation-plans/#options-et-filtres).

## ignore.webt

Dans le dossier de l’entrée, faites la liste des blocs à écarter de l’affichage. Écrivez un nom de fichier ou de dossier par ligne, numéro et extension compris.

```text
02 Le salon jaune.webp
03 Autre image.jpg
```

Pour vous rappeler pourquoi vous avez écarté ces deux images, vous pouvez ajouter une ligne de commentaire, par exemple `# En attente des légendes`. Dans `ignore.webt`, webette saute les lignes vides et celles qui commencent par `#`. Il traite `*` comme un caractère ordinaire.

Le moteur peut toujours copier un média ou le retrouver dans [une référence](/fr/features/reuse-a-block/). [Écarter un bloc de l’affichage](/fr/features/draft-ignore-and-unlisted/#ecarter-un-bloc) ne protège pas le fichier.

## navigation.webt et reference.webt

Ces deux fichiers ont une position parmi les blocs. Vous pouvez les numéroter.

- `01 navigation.webt` fournit un [plan de navigation](/fr/reference/navigation-plans/) que le thème peut afficher.
- `03 reference.webt` [réutilise un bloc](/fr/features/reuse-a-block/#comme-bloc-independant) à la troisième place si les deux autres portent les numéros `01` et `02`.

## Fichiers lus par un plugin

Un plugin peut définir ses propres fichiers. Par exemple, `created.webt` et `updated.webt` servent au [plugin de dates](/fr/features/tags-and-dates/#fixer-une-date). Avant de les ajouter, vérifiez que le site charge ce plugin.
