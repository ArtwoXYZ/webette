# Mettre le site en ligne

Choisissez un hébergeur qui sait afficher le fichier `index.html` de chaque dossier. Réservez un domaine ou un sous-domaine au site. Les liens qui commencent par `/` partent de la racine de ce domaine.

## Préparez une copie

1. Dans **Réglages → Réglages du site → Informations du site**, renseignez l’adresse publique. Arrêtez l’aperçu.
2. Choisissez **Publier → Préparer une copie…**. Sélectionnez un emplacement en dehors du dossier du site.
3. Ouvrez le nouveau dossier. Il contient les pages, les images, les styles, le plan du site et les fichiers destinés aux lecteurs que les extensions ont pu créer, par exemple `feed.xml`. Vérifiez le contenu avant l’envoi. Les pages hors menu restent publiques.
4. Transférez le **contenu** de cette copie dans un nouveau dossier sur le serveur, avec `index.html` à la racine. Une fois l’envoi terminé, faites pointer le site vers ce dossier. Gardez la version précédente pour pouvoir revenir en arrière.

webette génère la copie à neuf. L’aperçu peut contenir des brouillons et un script d’actualisation. Gardez-le sur votre ordinateur.

## Envoyez le site depuis la console

Si votre hébergeur propose un [accès SFTP configuré pour webette](https://tangled.org/artwo.xyz/webette/blob/main/docs/hosting.md), choisissez **Publier → Publier par SFTP…**. Saisissez l’alias SSH et le domaine convenus avec l’administrateur. Cliquez sur **Voir les changements** pour connaître le nombre de fichiers ajoutés, modifiés ou retirés.

Vérifiez le domaine avant de cliquer sur **Publier**. webette envoie la copie que vous venez de vérifier. Si vous modifiez entre-temps une page que vous voulez inclure, annulez et relancez la vérification. Pour revenir en arrière, choisissez **Publier → Version précédente…**, relisez les changements et cliquez sur **Rétablir**.

## Depuis le terminal

Lancez une [génération complète](/fr/reference/command-line/) et copiez les fichiers publics de `_public` dans un dossier vide. Gardez `_model`, les journaux, les réglages et `nginx.conf` sur votre ordinateur. N’incluez `.htaccess` qu’après avoir vérifié la configuration d’Apache. Voir [Plan du site et serveur](/fr/features/sitemap-and-server-settings/).

## Vérifiez le résultat en ligne

Ouvrez le site dans une fenêtre de navigation privée. Suivez un lien, chargez une image, actualisez la page et essayez une adresse qui n’existe pas. Demandez à l’hébergeur de renvoyer `404.html` avec le code 404 pour les pages introuvables et de désactiver la liste des fichiers des dossiers. Vérifiez que les adresses des brouillons et `/_model/site.json` sont inaccessibles.
