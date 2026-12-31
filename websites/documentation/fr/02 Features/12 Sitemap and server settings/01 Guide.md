# Vérifier le sitemap et le serveur

Votre site fonctionne en local et vous connaissez son futur domaine. Avant d’envoyer les fichiers, contrôlez une adresse dans `sitemap.xml`. Ce fichier donne aux moteurs de recherche la liste des pages du site.

## Adresse publique

1. Dans **Réglages → Réglages du site → Informations du site**, complétez **Adresse du site**. Pour cet exemple, prenez `https://example.org`. Pour publier, remplacez-le par votre vrai domaine avec `https://`.
2. Cliquez sur **Enregistrer** puis **Générer**. Ouvrez `_public/sitemap.xml` dans un éditeur de texte.
3. Cherchez une page publiée. Pour une entrée `Mon entrée` de la collection `Ma collection`, la balise `<loc>` contient le domaine suivi de la [route](/fr/reference/glossary/#route) de l’entrée.

```xml
<loc>https://example.org/ma-collection/mon-entree/</loc>
```

Si la ligne commence directement par `/ma-collection/`, l’adresse publique manque. Elle sert aussi au [flux RSS](/fr/cookbook/offer-an-rss-feed/#preparer-le-site). La remplir dans l’application ne réserve aucun domaine et ne transfère aucun fichier.

## Pages et dates

Vérifiez qu’une entrée publiée apparaît dans le sitemap et qu’un [brouillon ou une entrée marquée `unlisted.webt`](/fr/features/draft-ignore-and-unlisted/#choisir-un-fichier) en est absent. Une page marquée `unlisted.webt` reste accessible par son adresse.

Si vous placez `unlisted.webt` dans **Ma collection**, cherchez aussi `/ma-collection/mon-entree/` dans le sitemap. Ni la collection ni ses entrées n’y figurent. Le lien direct vers l’entrée fonctionne toujours.

À l’adresse de la collection, webette écrit le [layout `accessForbidden`](/fr/reference/template-context/#pages-d-erreur). Le message « Accès refusé » peut donc s’afficher avec le statut HTTP 200 d’une page ordinaire. Seul le serveur peut renvoyer un vrai statut 403 ou exiger une authentification.

`lastmod` indique la dernière modification connue. Une page inchangée conserve la date enregistrée lors du [build](/fr/reference/glossary/#build) précédent, y compris dans une copie pour l’hébergeur.

[`updated.webt`](/fr/features/tags-and-dates/#fixer-une-date) a priorité avec le plugin de dates. Si la date est inconnue, seule l’adresse figure dans le sitemap.

## Fichiers pour le serveur

Dans **Réglages → Réglages du site → Génération**, deux options produisent des fichiers dans `_public`. La [copie pour l’hébergeur](/fr/cookbook/publish-a-folder/#preparer-une-copie) écarte les deux.

| Fichier | Quand s’en servir |
| --- | --- |
| `.htaccess` | Pour Apache, si l’hébergeur autorise ces directives. C’est un fichier caché. Comparez les règles à celles du serveur avant de le transférer à part. |
| `nginx.conf` | Exemple pour la personne qui administre Nginx. Elle adapte le domaine et le dossier dans la configuration du serveur. Gardez-le hors des fichiers publics. |

Sur un hébergement statique géré, vérifiez directement les options de l’hébergeur pour la page d’erreur et les adresses de dossiers.

## Tester une erreur 404

Par défaut, webette génère `404.html` à partir du [template](/fr/reference/site-configuration/#templates-et-assets) déclaré pour les pages introuvables. Configurez votre hébergeur pour servir ce fichier aux adresses inconnues.

Une fois [le site en ligne](/fr/cookbook/publish-a-folder/#envoyer-les-fichiers-a-un-hebergeur), ouvrez `/cette-page-n-existe-pas/` sur votre domaine. Vous devriez voir la page d’erreur de votre thème.

Dans l’onglet **Réseau** des outils du navigateur, rechargez cette adresse. Le premier document doit répondre avec le statut HTTP **404**.

Si vous obtenez **200** ou une redirection vers l’accueil, vérifiez la règle des pages introuvables chez l’hébergeur.
