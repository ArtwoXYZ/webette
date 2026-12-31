# Installer et utiliser la console

La **console** est l’application de bureau de webette. Elle ouvre votre dossier et construit les pages du site. Vous écrivez dans un éditeur de texte et vous regardez le résultat dans votre navigateur.

## Installer Webette Nightly

Ouvrez la [page de téléchargement de Webette Nightly](https://github.com/ArtwoXYZ/webette/releases/tag/nightly). Nightly est la version de test. Dans le tableau **Platform**, prenez le fichier qui correspond à votre ordinateur.

| Ordinateur | Installation |
| --- | --- |
| Mac avec puce Apple | Ouvrez le `.dmg`. Faites glisser **Webette Nightly** dans **Applications** et lancez-la depuis ce dossier. À la fin de l’installation, cliquez sur **Close**. |
| Windows x64 | Sur le `.zip`, faites un clic droit et choisissez **Extraire tout**. Dans le dossier obtenu, ouvrez `Webette Nightly-Setup.exe`. Laissez les autres fichiers à côté. |
| Linux x64 | Décompressez le `.tar.gz` et lancez `installer`. Sur Debian et Ubuntu, installez d’abord les paquets `libwebkit2gtk-4.1-0` et `libayatana-appindicator3-1`. |

Sur Mac et Windows, le système peut signaler ou bloquer cette version de test. Vérifiez la provenance du fichier et les indications de la rubrique **Install on your computer** sur la page de téléchargement.

## Allumer la console

Ouvrez Webette Nightly. Si l’écran est éteint, cliquez sur le bouton rouge en haut à droite. Attendez que le bouton **Dossier** apparaisse. Sur cette capture, on a déjà ouvert le dossier `mon-site`.

![La console avec Dossier au centre, Test en bas à gauche et les réglages à droite.](block: 02 Console.jpg)

- Pour passer les menus en français, choisissez **Settings → Language → Français**. Pour revenir à l’anglais, choisissez **Réglages → Langue → English**. La [langue du site](/fr/reference/site-settings/#titre-et-adresse) se règle séparément.
- **Muet** coupe tous les sons. Dans **Réglages → Musique**, choisissez **Sans musique** pour garder les bruitages seuls.

## Ouvrir un site

| Vous avez… | Que faire ? |
| --- | --- |
| Envie de suivre le manuel | [Insérez la cartouche Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel). Vous pourrez ensuite ajouter vos propres pages. |
| Un fichier ZIP du catalogue | [Insérez cette cartouche](/fr/concept/learn-more/#inserer-le-zip) pour créer votre copie. |
| Un site webette sur l’ordinateur | Dans **Dossier → Choisir un dossier…**, choisissez le dossier qui contient `webette.config.ts`. |
| Un lien vers un dépôt Git | [Copiez le dépôt sur votre ordinateur](/fr/cookbook/open-from-git/#cloner-un-depot) depuis le menu **Dossier**. |

Pour découvrir l’application avec les exercices intégrés, choisissez **Dossier → Tutoriel**, puis **Test → Site web**. Le Playground s’ouvre dans le navigateur. Les exercices en français et en anglais ont chacun leur dossier.

## Mettre à jour la console

1. Dans **Réglages → Mises à jour**, cliquez sur **Vérifier**.
2. Si une nouvelle édition est disponible, cliquez sur **Télécharger**.
3. Enregistrez votre travail. Si **Stop** apparaît à la place de **Test**, arrêtez l’[aperçu](/fr/reference/glossary/#apercu). Revenez dans **Mises à jour** et cliquez sur **Installer et redémarrer**.

Après le redémarrage, la date et le numéro de l’édition figurent sous l’écran. Retrouvez votre site dans **Dossier → Dossiers récents**.
