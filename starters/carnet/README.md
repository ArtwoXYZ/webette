# Le carnet de voyage de webette.org

Dans la console, choisissez **Dossier → Insérer une cartouche** et ouvrez le ZIP.
Vous pouvez aussi extraire le ZIP vous-même et choisir le dossier qui contient
`webette.config.ts`.

Appuyez sur **Test**, puis sur **Site web**. Laissez le navigateur ouvert
pendant que vous modifiez les fichiers.

## Trois essais

1. **Changer l’ordre du menu.** Renommez `02 Notes` en `01 Notes`, puis
   `01 À propos` en `02 À propos`. Les numéros restent dans les dossiers.
   Le menu place désormais Notes en premier.
2. **Renommer une page.** Dans Notes, renommez `02 Salon de réception` en
   `02 Salon de thé`. Depuis l’accueil, ouvrez la carte. Son adresse finit
   maintenant par `/notes/salon-de-the/`.
3. **Terminer une carte.** Dans `03 Vol de nuit`, ouvrez `02 Carte.md`
   et écrivez la fin de la lettre. Enregistrez puis retirez `draft.webt`.
   La carte fera partie du site la prochaine fois que vous le générerez.

## À votre tour

Créez un dossier `04 Retour` dans Notes, avec une photo et un fichier de
texte. Le premier fichier image sert de couverture. Son nom, sans numéro,
décrit la photo pour les personnes qui utilisent un lecteur d’écran.
`description.webt` ajoute une courte légende. Ici, on y a mis les dates.

Changez « Mon site » dans **Réglages → Réglages du site → Informations du site**.
Cliquez sur **Stop**, puis sur **Générer**. Vérifiez le contenu de `_public`.
Pour envoyer cette version à votre hébergeur, choisissez **Publier → Publier
par SFTP…**, puis **Voir les changements**. Vérifiez la liste avant de
confirmer. Vous pouvez aussi envoyer tout le contenu de `_public` avec
l’outil de votre hébergeur. Gardez le dossier du site pour vos prochaines
modifications.

Les textes et images d’exemple se remplacent librement. Si vous gardez
des photos, conservez leurs crédits dans la page À propos.

## Les cartes

Ces petits récits sont imaginaires. Les images viennent de Wikimedia Commons.

- [Imperial Hotel Interior Lobby](https://commons.wikimedia.org/wiki/File:Imperial_Hotel_Interior_Lobby.jpg), National Gallery of Art Library. Couleurs retravaillées par Artwo, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Risshō Kōsei Kai Temple, Reception Room](https://commons.wikimedia.org/wiki/File:Rissh%C5%8D_K%C5%8Dsei_Kai_Temple_-_Reception_Room.jpg), domaine public.
- [1960’s Japanese Postcard](https://commons.wikimedia.org/wiki/File:1960%27s_Japanese_Postcard_%2852783101112%29.jpg), Larry Syverson, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).

Le projet webette est celui de Romain « Artwo » Rouault. Modèles et styles
sous Apache 2.0, textes d’exemple sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Les licences et mentions figurent dans `_starter`. Les photos sont fournies
en WebP. Les droits sur vos propres textes et images vous appartiennent.
