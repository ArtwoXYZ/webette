# Ouvrir un site depuis Git

Un dépôt Git rassemble les fichiers d’un projet et leur historique. La [console webette](/fr/reference/glossary/#console) peut en faire une copie sur votre ordinateur, puis récupérer les changements.

Vous pouvez fermer webette et continuer à modifier vos fichiers hors ligne.

Si vous avez déjà un dossier et voulez seulement voir son contenu, choisissez **Dossier → Choisir un dossier…**. Pour suivre les changements d’un dépôt dans l’application, [installez Git](https://git-scm.com/install/) et relancez webette.

## Ouvrir une copie locale

Dans **Dossier → Ouvrir depuis Git…**, choisissez **Dépôt local…**. Sélectionnez votre copie du dépôt.

Si plusieurs sites sont proposés, choisissez le dossier de celui que vous voulez modifier. Vous gardez vos fichiers et votre branche actuels.

## Cloner un dépôt

1. Sur Tangled, GitHub, GitLab, Codeberg ou votre serveur Git, copiez l’adresse de clonage HTTPS ou SSH du projet. Pour un exemple, [ouvrez les sites de webette](#ouvrir-les-sites-de-webette).
2. Dans **Dossier → Ouvrir depuis Git…**, collez l’adresse. Laissez **Branche** vide pour la branche par défaut, ou saisissez le nom de celle que vous suivez.
3. Vérifiez **Nouveau dossier**. Cliquez sur **Choisir l’emplacement…** et sélectionnez le dossier parent. Si le nom est déjà pris, [ouvrez la copie locale](#ouvrir-une-copie-locale) ou choisissez un autre nom.
4. Choisissez le site. Vérifiez sa configuration et ses plugins avant de cliquer sur **Test → Site web**. Ils peuvent exécuter du code sur votre ordinateur.

Pour un dépôt privé, configurez l’accès dans Git. Vérifiez l’identité de l’hôte SSH et chargez votre clé dans l’agent SSH si nécessaire. Gardez les mots de passe et jetons hors de l’adresse.

## Ouvrir les sites de webette

Pour voir le code du manuel que vous lisez, utilisez cette adresse de clonage et la branche `main`.

```text
https://tangled.org/artwo.xyz/webette
```

Ouvrez **websites** dans la liste des sites. Choisissez **documentation** pour le manuel, **webette.org** pour la vitrine ou **hub.webette.org** pour le catalogue. Une seule copie suffit.

Après **Stop**, choisissez **Dossier → Dépôt Git → Changer de site** pour en ouvrir un autre. **Dossier → Dossiers récents** vous ramène aussi aux sites déjà ouverts.

## Récupérer les changements

1. Sur l’ordinateur où vous venez d’écrire, enregistrez une révision et envoyez-la avec votre outil Git (`commit` puis `push`).
2. Sur l’autre ordinateur, arrêtez l’aperçu. Choisissez **Dossier → Dépôt Git → Voir les changements**.
3. Relisez la branche et dépliez la liste des fichiers. La mise à jour concerne **tout le dépôt**, y compris les autres sites. **Annuler** laisse les fichiers de travail intacts.
4. Cliquez sur **Mettre à jour le dossier**, puis **Test**. Vérifiez la phrase ou l’image que vous aviez modifiée.

Cette opération met à jour la copie locale. Pour modifier ce que voient les visiteurs, [publiez le site](/fr/cookbook/publish-a-folder/#preparer-une-copie).

## Si le site manque ou si Git s’arrête

- **Aucun site détecté**. webette cherche les fichiers `webette.config.ts` suivis par Git sans les exécuter. Vérifiez la branche et la présence du fichier dans le dépôt. **Utiliser ce dossier** ouvre le dossier sélectionné tel quel. Si le site n’a pas de configuration, le moteur utilise les [chemins par défaut](/fr/reference/tool-configuration/). Il cherche par exemple ses templates dans `templates`. Il ne crée ni configuration ni thème.
- **Modifications locales**. Enregistrez vos changements avec votre outil Git. L’application peut récupérer les nouvelles révisions si elles font directement suite à la vôtre. Si vous avez modifié les deux copies séparément, réunissez d’abord les changements dans votre outil Git.
- **Fichiers générés dans la liste**. Si vous gérez le dépôt, ajoutez ces lignes dans `.gitignore`. Elles concernent les nouveaux fichiers. Pour retrouver les réglages du site sur plusieurs ordinateurs, vous pouvez suivre `webette.settings.json`.

```text
_public/
.webette/
```

Les dates automatiques de webette restent dans `_public/_model` sur le premier ordinateur. Si vous les utilisez, [transférez aussi l’historique en privé](/fr/reference/model-and-history/#changer-d-ordinateur) avant le premier **Test**.
