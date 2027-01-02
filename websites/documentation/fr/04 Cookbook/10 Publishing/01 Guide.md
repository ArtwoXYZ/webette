# Test, génération et publication

**Publier** envoie la dernière génération. Si vous avez modifié un fichier depuis, cliquez d’abord sur **Générer** pour inclure vos changements.

## Quel bouton utiliser ?

| Bouton | Résultat |
| --- | --- |
| **Test** puis **Site web** | Aperçu local qui se met à jour pendant vos modifications. Les brouillons sont visibles par défaut. `_public` reste intact. |
| **Stop** | Ferme l’aperçu et libère les commandes de génération et de publication. |
| **Générer** | Remplace les fichiers du site dans `_public`. Les brouillons sont exclus. Votre site en ligne reste inchangé. |
| **Publier** | Compare la dernière génération au site distant et propose l’envoi par SFTP. |

## Quels fichiers mettre en ligne ?

Envoyez **le contenu de `_public`**. Après la génération, **Ouvrir le dossier** affiche ces fichiers. Chez votre hébergeur, `index.html` doit se trouver directement dans le dossier du domaine.

- Vérifiez [l’adresse publique](/fr/features/sitemap-and-server-settings/#adresse-publique) avant de générer.
- Les [entrées non listées](/fr/features/draft-ignore-and-unlisted/) restent accessibles par leur adresse. Les données [`webette.json`](/fr/reference/model-and-history/#le-modele-public) sont publiques si le partage est activé.
- Gardez le dossier du site et `.webette` pour vos modifications et vos sauvegardes. Une correction faite dans `_public` sera perdue à la génération suivante.

## Transfert manuel

Sauvegardez le site distant avant de le remplacer. Dans le gestionnaire de fichiers de l’hébergeur, envoyez les fichiers et sous-dossiers de `_public`. Retirez les anciennes pages qui ne doivent plus être accessibles. Un simple ajout peut les laisser en ligne.

## Publier par SFTP

Le serveur doit être [configuré pour webette](https://tangled.org/artwo.xyz/webette/blob/main/docs/hosting.md).

1. Dans **Publier → Publier par SFTP…**, renseignez **Alias SSH** et **Domaine**.
2. Cliquez sur **Voir les changements**. Contrôlez la destination, les ajouts, les modifications et les suppressions.
3. Cliquez sur **Publier** pour confirmer.

## Rétablir la version précédente

Dans **Publier → Version précédente…**, vérifiez les changements et cliquez sur **Rétablir**. Cette opération concerne le serveur. Vos fichiers de travail restent sur votre ordinateur.

Si la page ne change pas après l’envoi, consultez le [dépannage](/fr/features/troubleshooting/#mes-changements-manquent-sur-le-site-en-ligne).
