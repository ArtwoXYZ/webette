# Ouvrir un site depuis Git

Un dépôt Git garde l’historique de vos fichiers. webette en fait une copie sur votre ordinateur. Une fois le site ouvert, vous pouvez vous déconnecter et continuer à travailler dans ce dossier.

## Faites une première copie

Installez [Git](https://git-scm.com/downloads), puis relancez la console. Vous avez déjà le site sur cet ordinateur ? Ouvrez-le avec **Dossier → Choisir un dossier…**. Cette commande fonctionne aussi sans Git.

1. Sur Tangled, GitHub, GitLab, Codeberg ou votre propre serveur Git, copiez l’adresse de clonage HTTPS ou SSH du dépôt.
2. Dans **Dossier → Ouvrir depuis Git…**, collez cette adresse. Pour utiliser la branche par défaut, laissez **Branche** vide. Sinon, indiquez son nom.
3. Vérifiez le nom du **Nouveau dossier**. Cliquez sur **Choisir l’emplacement…** et sélectionnez le dossier qui va l’accueillir. webette crée la copie à cet endroit et préserve les dossiers existants.
4. Sélectionnez le site. Appuyez sur **Test**, puis sur **Site web** pour voir le résultat dans le navigateur.

N’ouvrez que des dépôts de confiance. Pour repérer les sites, webette recherche les fichiers `webette.config.ts` suivis par Git sans les exécuter. Ensuite, la configuration et les extensions du site peuvent exécuter du code sur votre ordinateur. Vérifiez ce qui change dans ces fichiers avant de tester le site.

Pour un dépôt privé, configurez l’accès avec votre outil Git habituel. En SSH, vérifiez l’identité du serveur et chargez votre clé dans l’agent SSH. Gardez les mots de passe et les jetons hors de l’adresse.

## Ouvrez les trois sites de webette

Collez `https://tangled.org/artwo.xyz/webette` et laissez **Branche** vide. La branche par défaut, `main`, contient les fichiers qui servent à publier les sites. Ouvrez **websites**. Choisissez **webette.org** pour la vitrine, **hub.webette.org** pour le catalogue ou **documentation** pour ce manuel.

Pour passer de l’un à l’autre, appuyez sur **Stop**, puis choisissez **Dossier → Dépôt Git → Changer de site**. Une seule copie du dépôt suffit. **Dossier → Dossiers récents** vous ramène directement à chaque site.

## Récupérez les changements d’un autre ordinateur

1. Sur l’ordinateur où vous avez travaillé, enregistrez et envoyez vos modifications avec votre outil Git.
2. Sur cet ordinateur, arrêtez l’aperçu. Choisissez **Dossier → Dépôt Git → Voir les changements**.
3. Relisez le nom de la branche et dépliez la liste des fichiers. La mise à jour concerne **tout le dépôt**, y compris les autres sites qu’il contient. **Annuler** laisse vos fichiers de travail intacts.
4. Cliquez sur **Mettre à jour le dossier**, puis sur **Test**.

Si vous avez aussi travaillé sur cet ordinateur, ouvrez la liste **Modifications locales**. Enregistrez ces changements dans Git. Si chaque copie a ses propres versions, réunissez les deux historiques avec votre outil Git. webette sait avancer dans un même historique.

Si vous gérez le dépôt, ajoutez les dossiers générés `_public/` et `.webette/` au fichier `.gitignore`. La console enregistre vos réglages dans `webette.settings.json`. Vous pouvez inclure ce fichier dans Git pour retrouver les mêmes réglages sur l’autre ordinateur.

webette vous laisse décider quand enregistrer et envoyer vos modifications avec Git. Pour changer le site que voient vos visiteurs, suivez le guide [Mettre le site en ligne](/fr/cookbook/publish-a-folder/).
