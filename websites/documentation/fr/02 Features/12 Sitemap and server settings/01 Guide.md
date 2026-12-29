# Plan du site et serveur

À chaque génération, webette crée un fichier `sitemap.xml` à la racine du dossier de sortie. Il recense les adresses des pages publiques. Les pages hors menu et celles exclues de la génération en sont absentes.

Le champ `lastmod` indique quand la page a changé. Avec **Publier → Préparer une copie…**, une page inchangée garde la date enregistrée lors de la dernière génération. Si vous avez choisi une date avec `updated.webt` et l’extension de gestion des dates, elle a la priorité. Quand la date est inconnue, seule l’adresse figure dans le plan du site.

## Indiquez l’adresse publique

Ouvrez **Réglages → Réglages du site → Informations du site**. Dans **Adresse du site**, entrez l’adresse que les lecteurs utiliseront, avec `https://`. Dès la prochaine génération, les liens du plan du site seront complets. Si vous laissez le champ vide, les chemins partiront de la racine du site.

Ouvrez le fichier, cherchez une page que vous connaissez et vérifiez son domaine. Pensez aussi à renseigner cette adresse avant d’activer le flux RSS ou de préparer une publication externe.

## Vérifiez les fichiers du serveur

Dans **Génération**, deux options concernent l’hébergement.

- `.htaccess` contient des règles pour Apache. Elles ne s’appliquent que si l’hébergeur les autorise.
- `nginx.conf` est un exemple destiné à la personne qui administre le serveur Nginx. Elle devra adapter le nom du site et le chemin de son dossier sur le serveur.

Selon votre hébergeur, vous n’aurez besoin d’aucun des deux. Gardez les données internes, les journaux et les exemples de configuration hors des fichiers publics. Une page hors menu reste accessible à toute personne qui en connaît le lien.

## Essayez une adresse qui n’existe pas

webette crée `404.html` à partir du modèle d’erreur. Demandez à l’hébergeur de servir cette page avec le code HTTP 404 quand une adresse est introuvable. Après la mise en ligne, inventez une adresse sur le site. Vérifiez que le lien de la page d’erreur vous ramène à l’accueil.

Le guide [Mettre le site en ligne](/fr/cookbook/publish-a-folder/) reprend les dernières vérifications.
