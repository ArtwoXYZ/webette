# Installer et utiliser webette

La **console webette** est l’application de bureau qui vous permet d’ouvrir un site, de le tester et de le publier.

## Installer Webette Nightly

Ouvrez la [page de téléchargement de Webette Nightly](https://github.com/ArtwoXYZ/webette/releases/tag/nightly). Nightly est la version de test. Dans le tableau **Platform**, prenez le fichier qui correspond à votre ordinateur.

| Ordinateur | Installation |
| --- | --- |
| Mac avec puce Apple | Ouvrez le `.dmg`. Faites glisser **Webette Nightly** dans **Applications** et lancez-la depuis ce dossier. |
| Windows x64 | Décompressez l’archive `.zip`. Lancez `Webette Nightly-Setup.exe` depuis le dossier obtenu, avec les autres fichiers à côté. |
| Linux x64 | Décompressez le `.tar.gz` et lancez `installer`. Sur Debian et Ubuntu, installez d’abord les paquets `libwebkit2gtk-4.1-0` et `libayatana-appindicator3-1`. |

Les téléchargements couvrent les trois plateformes du tableau. Il n’y a pas d’installeur spécifique pour les Mac Intel ou Windows ARM.

Sur Mac et Windows, le système peut signaler ou bloquer cette version de test. Vérifiez la provenance du fichier et les indications de la rubrique **Install on your computer** sur la page de téléchargement.

## Allumer la console webette

Ouvrez Webette Nightly. Si l’écran est éteint, cliquez sur le bouton rouge en haut à droite. Attendez que le bouton **Dossier** apparaisse. Sur cette capture, on a déjà ouvert le dossier `mon-site`.

![La console webette avec le dossier mon-site à l’écran, Test à gauche, Générer et Publier à droite.](block: 02 Console.jpg)

**Dossier** change de rôle pendant **Test**. Il ouvre alors le dossier du site sur votre ordinateur. Cliquez sur **Stop** pour retrouver le menu qui permet de choisir un autre site.

- Pour passer les menus en français, choisissez **Settings → Language → Français**. Pour revenir à l’anglais, choisissez **Réglages → Langue → English**. La [langue du site](/fr/reference/site-settings/#titre-et-adresse) se règle séparément.
- **Muet** coupe tous les sons. Dans **Réglages → Musique**, choisissez **Sans musique** pour garder les bruitages seuls.

## Ouvrir un site

| Vous avez… | Que faire ? |
| --- | --- |
| Un fichier ZIP du catalogue | [Insérez cette cartouche](/fr/concept/learn-more/#inserer-le-zip) pour créer votre copie. |
| Un site webette sur l’ordinateur | Dans **Dossier → Choisir un dossier…**, choisissez le dossier qui contient `webette.config.ts`. |
| Un lien vers un dépôt Git | [Copiez le dépôt sur votre ordinateur](/fr/cookbook/open-from-git/#cloner-un-depot) depuis le menu **Dossier**. |

Pour suivre les leçons de ce manuel, [téléchargez la cartouche **Mon site**](/assets/downloads/mon-site.zip) et [ouvrez-la dans la console](/fr/concept/start/#ouvrir-la-cartouche-du-manuel).

Le menu **Dossier → Tutoriel** ouvre le **Playground**, un autre site avec ses propres exercices. La console conserve vos essais d’une session à l’autre, dans un dossier par langue.

## Tester, générer et publier

| Bouton | Ce qui se passe |
| --- | --- |
| **Test** | Cliquez sur **Site web** pour voir [vos changements en direct](/fr/concept/build-and-test/#tester-un-brouillon). L’aperçu peut afficher vos brouillons. Il laisse les fichiers déjà générés intacts. |
| **Générer** | webette crée les fichiers du site dans `_public`, sans les brouillons. Cliquez sur **Ouvrir le dossier** pour les voir ou [les envoyer vous-même](/fr/cookbook/publish-a-folder/#envoyer-les-fichiers-a-un-hebergeur). |
| **Publier** | Sur un serveur configuré pour webette, vous pouvez [envoyer la dernière génération par SFTP](/fr/cookbook/publish-a-folder/#publier-par-sftp) ou rétablir la version précédente. |

Pendant l’aperçu, cliquez sur **Stop** pour retrouver l’accès à **Générer** et **Publier**. Si vous avez modifié votre site depuis la dernière génération, cliquez sur **Générer** avant de l’envoyer.

## Mettre à jour la console webette

Inutile d’installer chaque Nightly à sa sortie. Quand vous lancez une mise à jour, la console webette vous propose la dernière édition disponible.

1. Dans **Réglages → Mises à jour**, cliquez sur **Vérifier**.
2. Si une nouvelle édition est disponible, cliquez sur **Télécharger**.
3. Enregistrez votre travail. Si **Stop** apparaît à la place de **Test**, arrêtez l’[aperçu](/fr/reference/glossary/#apercu). Revenez dans **Mises à jour** et cliquez sur **Installer et redémarrer**.

Après le redémarrage, la date et le numéro de l’édition figurent sous l’écran. Retrouvez votre site dans **Dossier → Dossiers récents**.

> [!WARNING]
> Si vous utilisiez une version où **Test** écrivait dans `_public`, cliquez une première fois sur **Générer** avant d’envoyer ce dossier à votre hébergeur. Il peut encore contenir vos brouillons et l’ancien modèle de données.
