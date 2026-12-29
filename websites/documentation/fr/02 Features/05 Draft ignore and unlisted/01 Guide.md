# Brouillons et pages hors menu

Placez le fichier qui correspond à votre choix dans le dossier concerné.

| Fichier | Avec Test | Avec Générer |
| --- | --- | --- |
| `draft.webt` | Le brouillon apparaît par défaut | La page est exclue |
| `ignore.webt` | Les blocs indiqués sont masqués dans la mise en page habituelle | Les mêmes blocs sont masqués |
| `unlisted.webt` | La page disparaît des listes automatiques | La page disparaît des listes et du plan du site |

## Gardez une page en chantier

Créez un fichier vide nommé `draft.webt` dans l’entrée. Retirez-le quand la page est prête. La commande `serve --no-include-drafts` permet de masquer les brouillons dans l’aperçu. La génération les exclut même si vous venez de les relire dans le navigateur.

Évitez de faire un lien vers un brouillon depuis une page publiée. La destination manquera à la mise en ligne. Relisez le journal avant l’envoi.

## Masquez un ou plusieurs blocs

Dans `ignore.webt`, écrivez un nom de fichier par ligne.

```text
# À laisser de côté pour le moment
02 Croquis.jpg
03 Première fin.md
```

Reprenez les numéros, les espaces et les extensions à l’identique. L’astérisque ne remplace aucun caractère. Un bloc masqué peut encore être cité, réutilisé ou copié parmi les médias du site. **Gardez les fichiers privés en dehors du dossier du site.**

## Partagez une page par son adresse

Ajoutez un fichier vide `unlisted.webt` dans l’entrée. webette crée la page et toute personne qui connaît son adresse peut l’ouvrir. Dans une collection, ce fichier remplace l’index par un message indiquant que la liste est indisponible. Les entrées de cette collection disparaissent aussi des listes automatiques.

Une page hors menu reste publique. Un lien ajouté à la main permet toujours d’y accéder.
