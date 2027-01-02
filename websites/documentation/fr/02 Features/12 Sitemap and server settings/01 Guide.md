# Sitemap et serveur

`_public/sitemap.xml` liste les adresses des pages que webette signale aux moteurs de recherche.

## Adresse publique

**Réglages → Réglages du site → Informations du site → Adresse du site** · `site.url`

Après **Enregistrer** puis **Générer**, chaque `<loc>` doit contenir l’adresse complète de la page. Une valeur qui commence par `/` indique que l’adresse publique manque.

```xml
<loc>https://example.org/infos/horaires/</loc>
```

Le [flux RSS](/fr/cookbook/offer-an-rss-feed/) utilise la même adresse. L’enregistrer ne réserve aucun domaine et ne met aucun fichier en ligne.

## Pages et dates

| Contenu | `sitemap.xml` |
| --- | --- |
| Entrée ou index visible | Adresse et date de modification si connue |
| `draft.webt`, `unlisted.webt` | Entrée exclue |
| Collection non listée | Collection et entrées exclues |
| `ctx.renderPage` | Page créée par un plugin, absente du sitemap |

`lastmod` reste inchangé tant que la page ne change pas. Avec le [plugin de dates](/fr/features/tags-and-dates/#fixer-une-date), `updated.webt` a priorité.

## Fichiers pour le serveur

**Réglages → Réglages du site → Génération** · Deux options désactivées par défaut.

| Après **Générer** | Quand s’en servir |
| --- | --- |
| `_public/.htaccess` | Pour Apache, si votre hébergeur autorise ces directives. Ce fichier caché fait partie du site à publier. Vérifiez les règles avant l’envoi. |
| `.webette/build/nginx.conf` | Exemple pour la personne qui administre Nginx. Elle adapte le domaine et le dossier dans la configuration du serveur. L’exemple reste sur votre ordinateur. |

## Tester une erreur 404

Configurez l’hébergeur pour servir `404.html` à une adresse inconnue. Ouvrez cette adresse, puis rechargez-la dans l’onglet **Réseau** des outils du navigateur. Vérifiez le statut du premier document.

| Statut | Interprétation |
| --- | --- |
| `404` | Le serveur indique bien une page introuvable |
| `200` ou redirection | Vérifiez la règle des erreurs 404 chez l’hébergeur |

Le [layout `accessForbidden`](/fr/reference/template-context/#pages-d-erreur) d’une collection non listée peut s’afficher avec le statut `200`. Seul le serveur peut exiger une authentification ou répondre `403`.
