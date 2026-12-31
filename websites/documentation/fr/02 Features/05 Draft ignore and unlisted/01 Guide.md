# Garder un brouillon ou retirer un lien

Vous travaillez sur `Ma collection/01 Mon entrée` dans [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel). Placez le fichier choisi à côté de `01 Texte.md`. Retirez-le pour annuler son effet.

## Choisir un fichier

| Votre objectif | Fichier à créer | Résultat de Générer |
| --- | --- | --- |
| Finir l’[entrée](/fr/reference/glossary/#entree) plus tard | `draft.webt` vide | La page est absente. |
| Transmettre un lien direct sans l’annoncer | `unlisted.webt` vide | La page est publique, hors des listes automatiques. |
| Enlever une photo du déroulé de la page | `ignore.webt` avec le nom de la photo | Le bloc est écarté de l’affichage habituel. |

> [!WARNING]
> Une entrée hors menu reste accessible à toute personne qui connaît son adresse. Un média ignoré peut aussi être copié. Gardez les fichiers privés en dehors du dossier du site.

## Garder un brouillon

Avec `draft.webt`, vous pouvez encore lire l’entrée dans **Test** si [les brouillons sont inclus](/fr/reference/site-settings/#apercu). **Générer** exclut l’entrée. Avec la CLI, `serve --no-include-drafts` la masque aussi en aperçu.

Évitez les liens vers un brouillon depuis une page publiée. Quand le texte est prêt, supprimez `draft.webt` et [vérifiez les fichiers générés](/fr/concept/build-and-test/#verifier-les-fichiers-generes).

## Partager une page par son adresse

Avant d’ajouter `unlisted.webt`, copiez l’adresse de l’entrée. Retournez dans **Ma collection**.

Le lien a disparu, mais `/ma-collection/mon-entree/` fonctionne toujours.

Les listes de tags et le sitemap écartent aussi la page. Les liens que vous avez écrits à la main restent en place.

Placé dans `Ma collection`, `unlisted.webt` retire toute la collection des listes automatiques. L’[index](/fr/reference/glossary/#index) signale que la liste est indisponible. Les liens directs vers les entrées restent utilisables.

## Écarter un bloc

Dans `ignore.webt`, écrivez un nom de fichier par ligne, avec son numéro et son extension. Les lignes qui commencent par `#` servent de commentaires.

```text
# Photos à trier
02 Photo.jpg
03 Autre photo.jpg
```

Le caractère `*` ne remplace aucun texte. Si une photo reste visible, vérifiez si vous l’avez [insérée dans le Markdown](/fr/features/images/#placer-la-photo-dans-le-texte) ou [réutilisée ailleurs](/fr/features/reuse-a-block/).
