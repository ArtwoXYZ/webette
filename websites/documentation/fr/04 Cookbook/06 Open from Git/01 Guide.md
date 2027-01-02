# Ouvrir un site depuis Git

Un dépôt Git conserve les fichiers d’un site et l’historique de leurs modifications. Vous pouvez en faire une copie sur votre ordinateur depuis la [console webette](/fr/reference/glossary/#console). Cette opération s’appelle le **clonage**.

Une fois le site sur votre ordinateur, vous pouvez modifier ses textes et ses images comme ceux de n’importe quel autre site webette, même hors ligne. Quand quelqu’un ajoute une entrée au dépôt, vous pouvez [récupérer ses changements](#recuperer-les-changements) depuis la console.

Pour utiliser les commandes Git de la console, [installez Git](https://git-scm.com/install/) et relancez webette. Si vous voulez simplement ouvrir un site qui est déjà sur votre ordinateur, choisissez **Dossier → Choisir un dossier…**.

> [!NOTE]
> **Vous changez d’ordinateur ?** Si Git ignore le dossier `.webette`, vos dates automatiques restent sur l’ancien ordinateur. [Copiez aussi le dossier `.webette/build/model`](/fr/reference/model-and-history/#changer-d-ordinateur) en privé avant de générer le site sur le nouvel ordinateur.

## Ouvrir une copie locale

Dans **Dossier → Ouvrir depuis Git…**, choisissez **Dépôt local…**. Sélectionnez votre copie du dépôt.

Si plusieurs sites sont proposés, choisissez le dossier de celui que vous voulez modifier. Vous gardez vos fichiers et votre branche actuels.

## Cloner un dépôt

Pour un dépôt privé, configurez l’accès dans Git. Vérifiez l’identité de l’hôte SSH et chargez votre clé dans l’agent SSH si nécessaire. Gardez les mots de passe et jetons hors de l’adresse.

1. Sur Tangled, GitHub, GitLab, Codeberg ou votre serveur Git, copiez l’adresse de clonage HTTPS ou SSH du projet. Pour un exemple, [ouvrez les sites de webette](#ouvrir-les-sites-de-webette).
2. Dans **Dossier → Ouvrir depuis Git…**, collez l’adresse. Laissez **Branche** vide pour la branche par défaut, ou saisissez le nom de celle que vous suivez.
3. Vérifiez **Nouveau dossier**. Cliquez sur **Choisir l’emplacement…** et sélectionnez le dossier parent. Si le nom est déjà pris, [ouvrez la copie locale](#ouvrir-une-copie-locale) ou choisissez un autre nom.
4. Choisissez le site. Vérifiez sa configuration et ses plugins avant de cliquer sur **Test → Site web**. Ils peuvent exécuter du code sur votre ordinateur.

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

Cette opération met à jour la copie locale. Pour que les visiteurs voient vos changements, cliquez sur **Stop**, puis sur **Générer** et [publiez le site](/fr/cookbook/publish-a-folder/).

## Si le site manque ou si Git s’arrête

- **Aucun site détecté**. webette cherche les fichiers `webette.config.ts` suivis par Git sans les exécuter. Vérifiez la branche et la présence du fichier dans le dépôt. **Utiliser ce dossier** ouvre le dossier sélectionné tel quel. Si le site n’a pas de configuration, le moteur utilise les [chemins par défaut](/fr/reference/tool-configuration/). Il cherche par exemple ses templates dans `templates`. Il ne crée ni configuration ni thème.
- **Modifications locales**. Enregistrez une révision avec votre outil Git. La console peut mettre la copie à jour si les révisions reçues font directement suite à la vôtre.
- **Les deux copies ont changé**. Si vous avez enregistré une révision différente de chaque côté, gardez les deux copies. Dans votre outil Git, récupérez les révisions distantes (`fetch`), réunissez les deux historiques (`merge`), puis vérifiez les fichiers sur lesquels Git vous demande de choisir. Une fois la fusion terminée, envoyez-la avec `push` et reprenez [la mise à jour sur l’autre ordinateur](#recuperer-les-changements).
- **Fichiers générés dans la liste**. Si vous gérez le dépôt, ajoutez ces lignes dans `.gitignore`. Elles concernent les nouveaux fichiers. Pour retrouver les réglages du site sur plusieurs ordinateurs, vous pouvez suivre `webette.settings.json`.

```text
_public/
.webette/
```
