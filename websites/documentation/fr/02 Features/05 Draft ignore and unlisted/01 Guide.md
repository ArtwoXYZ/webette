# Brouillons et visibilité

Pour retirer une page de la prochaine génération, ajoutez `draft.webt` dans le dossier de l’entrée. Pour la laisser accessible par son adresse, utilisez `unlisted.webt`.

## Choisir un fichier

| Fichier dans l’entrée | Page générée | Effet |
| --- | --- | --- |
| `draft.webt` vide | Non | Entrée visible dans l’aperçu si les brouillons sont activés |
| `unlisted.webt` vide | Oui | Entrée absente des listes automatiques, du sitemap et du modèle public |
| `ignore.webt` avec une liste de noms | Oui | Blocs indiqués écartés de l’affichage habituel |

Pour annuler l’effet, retirez le fichier. Si le site est en ligne, [générez et publiez à nouveau](/fr/cookbook/publishing/). Vérifiez les suppressions chez votre hébergeur.

## Garder un brouillon

Le réglage [Voir les brouillons dans l’aperçu](/fr/reference/site-settings/#apercu) concerne **Test**. Le thème peut signaler les brouillons avec `entry.isDraft`. **Générer** les exclut dans tous les cas.

Pour une collection entière, placez `draft.webt` **dans chaque entrée**. Un seul marqueur dans le dossier de la collection ne couvre pas ses entrées. Le contenu de son `index` peut avoir son propre marqueur.

## Partager une page par son adresse

Une entrée non listée reste **publique**. Toute personne qui connaît son adresse peut ouvrir la page. Les liens écrits dans un bloc de texte continuent de fonctionner.

Dans une collection, [`unlisted.webt`](/fr/reference/webette-files/#unlisted-webt) s’applique aussi aux sous-collections et à leurs entrées. L’index affiche la page d’accès refusé.

## Écarter un bloc

Dans `ignore.webt`, écrivez un nom par ligne, numéro et extension compris. Par exemple, `02 Photo.jpg` écarte ce fichier. Effacez la ligne pour le rétablir.

Un média écarté peut encore être copié, inséré dans le texte ou [réutilisé ailleurs](/fr/features/reuse-a-block/). Gardez les fichiers privés hors du dossier du site.
