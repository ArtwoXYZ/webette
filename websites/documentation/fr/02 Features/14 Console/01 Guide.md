# Console webette

## Installer Webette Nightly

[Télécharger Webette Nightly](https://github.com/ArtwoXYZ/webette/releases/tag/nightly) · Version de test de l’application de bureau

| Ordinateur | Installation |
| --- | --- |
| Mac avec puce Apple | Ouvrez le `.dmg`. Faites glisser **Webette Nightly** dans **Applications** et lancez-la depuis ce dossier. |
| Windows x64 | Décompressez l’archive `.zip`. Lancez `Webette Nightly-Setup.exe` depuis le dossier obtenu, avec les autres fichiers à côté. |
| Linux x64 | Décompressez le `.tar.gz` et lancez `installer`. Sur Debian et Ubuntu, installez d’abord les paquets `libwebkit2gtk-4.1-0` et `libayatana-appindicator3-1`. |

Sur Mac et Windows, si le système bloque l’application, vérifiez l’origine du fichier et consultez **Install on your computer** sur la page de téléchargement.

## Ouvrir un site

Si l’écran est éteint, cliquez sur le bouton rouge en haut à droite. Pendant **Test**, **Dossier** ouvre le dossier courant sur l’ordinateur. Cliquez sur **Stop** pour retrouver le menu.

| Source | Commande |
| --- | --- |
| Site sur l’ordinateur | **Dossier → Choisir un dossier…** · Dossier contenant `webette.config.ts` |
| Site déjà ouvert | **Dossier → Dossiers récents** |
| [Cartouche ZIP](/fr/concept/learn-more/#inserer-le-zip) | Insérez la cartouche pour créer un site |
| [Dépôt Git](/fr/cookbook/open-from-git/) | **Dossier → Ouvrir depuis Git…** |
| Playground | **Dossier → Tutoriel** · Les essais sont conservés dans un dossier par langue |

![Commandes de la console webette. Test à gauche, Générer et Publier à droite.](block: 02 Console.jpg)

[Test, génération et publication](/fr/cookbook/publishing/) · [Réglages du site](/fr/reference/site-settings/)

## Langue et son

| Commande | Effet |
| --- | --- |
| **Settings → Language → Français** | Menus en français. La [langue du site](/fr/reference/site-settings/#titre-et-adresse) se règle séparément |
| **Muet** | Coupe tous les sons |
| **Réglages → Musique → Sans musique** | Garde les bruitages |

## Mettre à jour la console webette

1. **Réglages → Mises à jour → Vérifier**.
2. Si une version plus récente est disponible, cliquez sur **Télécharger**.
3. Enregistrez votre travail, arrêtez l’aperçu et cliquez sur **Installer et redémarrer**.

La date et le numéro de l’édition figurent sous l’écran.

> [!WARNING]
> Si l’ancienne version utilisait `_public` pour l’aperçu, cliquez sur **Générer** avant toute mise en ligne. L’ancien dossier peut encore contenir des brouillons et des données locales.
