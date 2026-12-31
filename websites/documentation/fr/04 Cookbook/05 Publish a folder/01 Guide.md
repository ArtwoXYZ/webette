# Mettre le site en ligne

Pour la [mise en ligne](/fr/reference/glossary/#publication), choisissez un hébergeur qui accepte les fichiers HTML.

Sans hébergement, vous pouvez déjà préparer la copie et vérifier son contenu. Les originaux restent dans `mon-site`.

## Préparer une copie

1. Si vous connaissez l’adresse publique du site, saisissez-la dans **Réglages → Réglages du site → Informations du site**. Utilisez l’adresse complète, par exemple `https://example.org`. [À quoi sert cette adresse ?](/fr/features/sitemap-and-server-settings/#adresse-publique)
2. Arrêtez **Test** avec **Stop**. Choisissez **Publier → Préparer une copie…**.
3. Choisissez un emplacement **en dehors** du dossier du site. webette y génère une copie à neuf. Vous pouvez faire cette opération directement, même si vous n’avez pas cliqué sur **Générer**.
4. Ouvrez la copie. Vous devez voir `index.html` au premier niveau, puis `ma-collection/mon-entree/index.html` pour l’exemple du manuel. Vos fichiers `.md`, le dossier `_model` et les brouillons restent sur votre ordinateur.

> [!WARNING]
> Les pages [hors menu](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) sont publiques. Vérifiez aussi les fichiers ajoutés par vos plugins, par exemple `feed.xml`.

## Envoyer les fichiers à un hébergeur

Dans le gestionnaire de fichiers de votre hébergeur, ouvrez le dossier qui correspond à votre domaine. Si un site existe déjà, conservez-en une sauvegarde et préparez le nouveau à part.

Transférez le **contenu** de la copie.

Pour que `https://example.org/` fonctionne, `index.html` doit se trouver directement dans le dossier du domaine. Les liens de l’exemple commencent par `/` et supposent que le site occupe son propre domaine ou sous-domaine.

Pour publier une modification, refaites une copie, remplacez l’ancienne version et vérifiez que les pages supprimées ne sont plus accessibles.

## Publier par SFTP

Avec [SFTP](/fr/reference/glossary/#sftp), la console envoie directement les fichiers à votre hébergeur.

Cette autre méthode demande un [serveur préparé pour webette](https://tangled.org/artwo.xyz/webette/blob/main/docs/hosting.md). L’administrateur vous fournit le domaine et l’alias SSH qui désigne ce serveur sur votre ordinateur.

1. Choisissez **Publier → Publier par SFTP…** et remplissez les deux champs.
2. Cliquez sur **Voir les changements**. Vérifiez le domaine, les ajouts, les modifications et surtout les retraits.
3. Cliquez sur **Publier** pour envoyer cette version. Si vous venez de corriger un fichier, annulez et relancez la vérification pour l’inclure.

Pour annuler le dernier envoi, choisissez **Publier → Version précédente…**, relisez la liste et cliquez sur **Rétablir**.

## Vérifier la mise en ligne

Ouvrez l’adresse publique dans une fenêtre privée, suivez le lien d’une entrée et rechargez la page.

Une adresse inventée doit renvoyer une [erreur 404](/fr/features/sitemap-and-server-settings/#tester-une-erreur-404). Vérifiez que `/_model/site.json` et les adresses de vos brouillons restent inaccessibles.

Vous utilisez le terminal ? [Générez une version complète](/fr/reference/command-line/#generer-le-site) avant tout transfert. Écartez `_model`, les journaux, les réglages et `nginx.conf`. N’envoyez `.htaccess` qu’après avoir vérifié [les réglages du serveur](/fr/features/sitemap-and-server-settings/#fichiers-pour-le-serveur).
