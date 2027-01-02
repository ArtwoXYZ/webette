# Vérifier le sitemap et le serveur

Le fichier `sitemap.xml` donne aux moteurs de recherche la liste des pages de votre site et leur adresse. Avant de mettre le site en ligne, ouvrez ce fichier pour vérifier que les liens utilisent bien votre nom de domaine.

## Adresse publique

1. Dans **Réglages → Réglages du site → Informations du site**, saisissez l’adresse de votre site dans **Adresse du site**. Si vous faites un essai, vous pouvez utiliser `https://example.org`. Pensez à remplacer cette adresse avant de publier.
2. Cliquez sur **Enregistrer**, puis sur **Générer**. Ouvrez `_public/sitemap.xml` dans un éditeur de texte.
3. Cherchez `mon-entree`. Pour la page de **Mon entrée**, vous devez retrouver votre adresse suivie de la [route](/fr/reference/glossary/#route) de la page, comme ici.

```xml
<loc>https://example.org/ma-collection/mon-entree/</loc>
```

Si la ligne commence directement par `/ma-collection/`, l’adresse publique manque. Elle sert aussi au [flux RSS](/fr/cookbook/offer-an-rss-feed/#preparer-le-site). La remplir dans l’application ne réserve aucun domaine et ne transfère aucun fichier.

## Pages et dates

Si vous avez suivi le parcours sans code, cherchez aussi `mon-autre-entree`. La page de cette deuxième entrée est absente du fichier tant qu’elle reste en [brouillon](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon).

Une entrée marquée [`unlisted.webt`](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) disparaît elle aussi du sitemap. Sa page reste accessible par son adresse. Si vous placez ce fichier dans **Ma collection**, la collection et toutes ses entrées disparaissent du sitemap.

À l’adresse de la collection, webette écrit le [layout `accessForbidden`](/fr/reference/template-context/#pages-d-erreur). Le message « Accès refusé » peut donc s’afficher avec le statut HTTP 200 d’une page ordinaire. Seul le serveur peut renvoyer un vrai statut 403 ou exiger une authentification.

`lastmod` indique la dernière modification connue. Une page inchangée conserve la date enregistrée lors de la [génération](/fr/reference/glossary/#build) précédente.

[`updated.webt`](/fr/features/tags-and-dates/#fixer-une-date) a priorité avec le plugin de dates. Si la date est inconnue, seule l’adresse figure dans le sitemap.

## Fichiers pour le serveur

Dans **Réglages → Réglages du site → Génération**, activez uniquement l’option qui correspond à votre serveur. Les deux sont désactivées par défaut.

| Après **Générer** | Quand s’en servir |
| --- | --- |
| `_public/.htaccess` | Pour Apache, si votre hébergeur autorise ces directives. Ce fichier caché fait partie du site à publier. Vérifiez les règles avant l’envoi. |
| `.webette/build/nginx.conf` | Exemple pour la personne qui administre Nginx. Elle adapte le domaine et le dossier dans la configuration du serveur. L’exemple reste sur votre ordinateur. |

Sur un hébergement statique géré, vérifiez directement les options de l’hébergeur pour la page d’erreur et les adresses de dossiers.

## Tester une erreur 404

Par défaut, webette génère `404.html` à partir du [template](/fr/reference/site-configuration/#templates-et-assets) déclaré pour les pages introuvables. Configurez votre hébergeur pour servir ce fichier aux adresses inconnues.

Une fois [le site en ligne](/fr/cookbook/publish-a-folder/#envoyer-les-fichiers-a-un-hebergeur), ouvrez `/cette-page-n-existe-pas/` sur votre domaine. Vous devriez voir la page d’erreur de votre thème.

Dans l’onglet **Réseau** des outils du navigateur, rechargez cette adresse. Le premier document doit répondre avec le statut HTTP **404**.

Si vous obtenez **200** ou une redirection vers l’accueil, vérifiez la règle des pages introuvables chez l’hébergeur.
