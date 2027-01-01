# webette

**Ce sont vos dossiers qui organisent votre site web.**

[Télécharger Nightly](https://github.com/ArtwoXYZ/webette/releases/tag/nightly) · [Site](https://webette.org/fr/) · [Catalogue](https://hub.webette.org/fr/) · [Manuel](https://doc.webette.org/fr/) · [Read in English](README.md)

Un dossier par projet pour un portfolio, un dossier par billet pour un blog.
Glissez une photo et un texte dans un nouveau dossier et une page apparaît.
Changez le numéro du dossier pour déplacer la page. Ajoutez un fichier vide
nommé `draft.webt` pour la garder au brouillon.

![À gauche, deux dossiers dans Notes. À droite, les deux pages illustrées du site, avec Bebette entre les fenêtres.](.tangled/assets/desk.png)

webette crée un site statique à partir des fichiers de votre ordinateur.
Vos textes, vos images et vos modèles restent ensemble. Pour emporter tout le
projet, copiez le dossier.

## Essayez avec votre prénom

[Webette Nightly](https://github.com/ArtwoXYZ/webette/releases/tag/nightly) est
la version de test pour Mac avec puce Apple, Windows x64 et Linux x64.
Elle garde vos exercices en français et en anglais dans deux dossiers distincts.

1. Dans la console, choisissez **Dossier → Tutoriel**. Appuyez sur **Test**,
   puis sur **Site web**.
2. Dans le navigateur, cliquez sur **Commencer**. Revenez dans la console
   et appuyez sur **Dossier** pendant que l’aperçu tourne.
3. Ouvrez `01 Playground`, puis `01 Changer un mot`. Avec un éditeur de texte,
   remplacez « Bebette » par votre prénom dans
   [01 Bonjour.md](packages/app/tutorial-fr/01%20Playground/01%20Changer%20un%20mot/01%20Bonjour.md).
   Enregistrez et regardez la page dans le navigateur.

**Stop** arrête l’aperçu. Pour installer la prochaine édition de Nightly,
ouvrez **Réglages → Mises à jour** et choisissez **Vérifier**.

Pour créer votre propre site, [ouvrez la cartouche du manuel](https://doc.webette.org/fr/concept/start/).
Vous apprendrez à ajouter une page, à écrire un article et à publier le site.

## Ouvrez votre site

- **Sur cet ordinateur** — Choisissez **Dossier → Choisir un dossier…**.
- **Dans un dépôt Git** — Avec [Git](https://git-scm.com/install/) installé,
  choisissez **Dossier → Ouvrir depuis Git…**. Collez l’adresse HTTPS ou SSH,
  choisissez où garder la copie, puis sélectionnez le site. Vous pourrez le
  rouvrir hors ligne depuis **Dossiers récents**.
- **Sur plusieurs ordinateurs** — Envoyez vos modifications avec votre outil
  Git habituel. Sur l’autre machine, choisissez **Dossier → Dépôt Git →
  Voir les changements**. Vérifiez la liste avant de mettre à jour le dossier.
  [Le guide Git](https://doc.webette.org/fr/cookbook/open-from-git/)
  explique le cas des dépôts qui contiennent plusieurs sites.

**Test** garde l’aperçu et les brouillons à part. Cliquez sur **Stop**, puis
sur **Générer**. Envoyez tout le contenu de `_public/` avec l’outil de
votre hébergeur ou choisissez [**Publier → Publier par SFTP…**](docs/hosting.md)
pour vérifier et envoyer cette génération. Une mise à jour Git laisse le site
en ligne intact.

## Partez d’un exemple

[Choisissez une cartouche](https://hub.webette.org/fr/starters/).
Ouvrez **Dossier → Insérer une cartouche…**, sélectionnez le ZIP et
glissez la cartouche dans la fente. Si elle contient des extensions,
la console vous en donne la liste avant de vous demander si vous faites
confiance à la cartouche. Nommez le dossier, puis choisissez où le créer.

| Cartouche | Premier essai |
| --- | --- |
| [Carnet de voyage](starters/carnet) | Terminez la carte postale en brouillon. |
| [Blog](starters/blog) | Écrivez un billet dans un fichier texte. |
| [Portfolio](starters/portfolio) | Ajoutez un projet et ses images. |
| [Mur d’images](starters/feed) | Accrochez une photo. |
| [Manuel](starters/guide) | Ajoutez un chapitre au sommaire. |
| [Jeu narratif](starters/game) | Écrivez une scène et proposez un choix. |

[Visitez Mica](https://hub.webette.org/assets/portfolio/) avant de
[télécharger la cartouche Portfolio](https://hub.webette.org/fr/starters/portfolio/).
Les flèches passent d’un projet à l’autre. Agrandissez une image pour
feuilleter la série avec les mêmes flèches. Dans Webette Nightly,
**Réglages → Guide du site** explique comment changer la première affiche
et la couleur du fond, ajouter un film et signer avec votre logo.

[Jouez à La Ligne de nuit](https://hub.webette.org/assets/game/) en français
ou en anglais. Dans la [cartouche](https://hub.webette.org/fr/starters/game/),
chaque scène a son dossier. Pendant **Test**, appuyez sur **M** dans le jeu pour
voir les embranchements et le fichier à modifier.
[Écrire une scène](https://doc.webette.org/fr/cookbook/write-a-visual-novel/).

N’ouvrez que des projets de confiance.
La configuration et les extensions peuvent exécuter du code sur votre ordinateur.
[Ce que fait webette sur votre machine](docs/privacy.md).

Le [parcours développement](https://doc.webette.org/fr/developers/) commence
par un dossier vide. Vous y créerez un thème, [écrirez un plugin](https://doc.webette.org/fr/developers/plugin/)
et [réunirez le tout dans une cartouche](https://doc.webette.org/fr/developers/cartridge/).

## Lancez le projet depuis le code

Le projet et les [tickets](https://tangled.org/artwo.xyz/webette/issues)
sont sur [Tangled](https://tangled.org/artwo.xyz/webette).
Le [miroir GitHub](https://github.com/ArtwoXYZ/webette) sert à fabriquer et
à distribuer l’application. Les deux dépôts s’ouvrent sur `main`.
Avec [Bun](https://bun.sh/) et Git, lancez le projet depuis ses sources.

```sh
git clone https://tangled.org/artwo.xyz/webette
cd webette
bun install --frozen-lockfile
bun run dev:app
```

La [vitrine](websites/webette.org), le [catalogue](websites/hub.webette.org)
et le [manuel](websites/documentation) sont eux-mêmes des dossiers webette.
Dans **Dossier → Ouvrir depuis Git…**, collez la même adresse, laissez
**Branche** vide et choisissez **websites**. Chaque site se
[publie depuis `main`](docs/websites.md) dès que ses changements sont validés.
Les contributions passent par `dev`.

[Artwo](https://bsky.app/profile/artwo.xyz) a dessiné Bebette et raconte
[la fabrication de webette](https://webette.org/fr/fabrication/).

[Contribuer](CONTRIBUTING.md) · [Nouveautés](CHANGELOG.md) · [Préparer une version de l’application](docs/versioning.md)

Le [code](LICENSE) est sous licence Apache 2.0. Les textes et les illustrations
sont sous [CC BY 4.0](LICENSES/CC-BY-4.0.txt), sauf mention contraire.
La photo du [hall](https://commons.wikimedia.org/wiki/File:Imperial_Hotel_Interior_Lobby.jpg)
provient de la National Gallery of Art Library. Artwo l’a recolorée sous
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
La [salle de réception](https://commons.wikimedia.org/wiki/File:Rissh%C5%8D_K%C5%8Dsei_Kai_Temple_-_Reception_Room.jpg)
est dans le domaine public. Voir les [licences](LICENSING.md) et les
[marques](TRADEMARKS.md).
