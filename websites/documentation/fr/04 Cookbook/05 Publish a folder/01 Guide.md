# Mettre le site en ligne

En cliquant sur **Générer**, vous avez préparé votre site dans le dossier `_public`, sur votre ordinateur. Pour le mettre en ligne, il vous reste à envoyer le contenu de ce dossier à votre hébergeur.

Vous pouvez [envoyer les fichiers vous-même](#envoyer-les-fichiers-a-un-hebergeur). Si votre serveur est configuré pour webette, le bouton [**Publier**](#publier-par-sftp) vous permet d’envoyer ces mêmes fichiers depuis la console.

## Faire une dernière modification

Imaginons que vous souhaitiez changer l’adresse de contact avant de publier.

1. Dans `mon-site`, ouvrez `Contact/01 Texte.md`. Remplacez `bonjour@example.org` par `contact@example.org` et enregistrez.
2. Cliquez sur **Test**, puis sur **Site web**. Vous voyez la nouvelle adresse sur la page **Contact**. Dans `_public`, la page contient encore l’ancienne adresse.
3. Cliquez sur **Stop**, puis sur **Générer**. Cette fois, la nouvelle adresse figure aussi dans `_public/contact/index.html`.

Vous pouvez vous arrêter ici si vous n’avez pas encore choisi d’hébergeur. Jusqu’à présent, tout s’est passé sur votre ordinateur.

<details>
  <summary>Que vérifier avant de publier votre propre site ?</summary>
  <ul>
    <li>Indiquez <a href="/fr/features/sitemap-and-server-settings/#adresse-publique">l’adresse de votre site</a> dans <strong>Réglages → Réglages du site → Informations du site</strong>, puis générez le site.</li>
    <li>Une <a href="/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse">entrée retirée des listes</a> reste accessible par son adresse. Pour la garder en brouillon, utilisez <code>draft.webt</code>.</li>
    <li>Tout le contenu de <code>_public</code> sera en ligne. Vérifiez notamment les <a href="/fr/features/images/#choisir-une-taille">données de localisation des photos</a>, les fichiers ajoutés par vos plugins et, si vous avez activé le partage, <a href="/fr/reference/site-settings/#recherche-et-filtres">le fichier webette.json</a>.</li>
  </ul>
</details>

## Envoyer les fichiers à un hébergeur

Pour la cartouche **Mon site**, choisissez un hébergement pour site statique avec un domaine comme `example.org` ou un sous-domaine comme `blog.example.org`.

1. Dans le gestionnaire de fichiers de votre hébergeur, ouvrez le dossier de votre domaine. S’il contient déjà un site, sauvegardez-le avant de le remplacer.
2. Dans la console webette, cliquez sur **Ouvrir le dossier** après la génération. Ouvrez `_public` dans `mon-site` si vous avez déjà fermé cette fenêtre.
3. Sélectionnez **tout ce qui se trouve dans `_public`** et envoyez votre sélection dans le dossier du domaine.

Chez votre hébergeur, `index.html` doit se trouver directement dans le dossier du domaine, à côté de `assets`, `contact` et `ma-collection`. Vous pouvez maintenant [vérifier le site en ligne](#verifier-la-mise-en-ligne).

## Publier par SFTP

Le bouton **Publier** permet à webette d’envoyer votre dernière génération par [SFTP](/fr/reference/glossary/#sftp). La personne qui a [configuré votre serveur pour webette](https://tangled.org/artwo.xyz/webette/blob/main/docs/hosting.md) pourra vous donner les deux informations à saisir.

1. Choisissez **Publier → Publier par SFTP…**. Remplissez **Alias SSH** et **Domaine**.
2. Cliquez sur **Voir les changements**. Vérifiez la destination et les fichiers que webette va ajouter, modifier ou retirer.
3. Cliquez sur **Publier** pour confirmer l’envoi.

Vous avez corrigé un texte entre-temps ? Cliquez sur **Annuler**, puis sur **Générer** et reprenez à l’étape 1. Sinon, c’est le texte de la dernière génération qui sera mis en ligne.

Pour revenir à la version précédente, choisissez **Publier → Version précédente…**, vérifiez les changements et cliquez sur **Rétablir**.

## Vérifier la mise en ligne

Ouvrez l’adresse de votre site dans une fenêtre de navigation privée. Vous devriez reconnaître la phrase de bienvenue que vous avez écrite dans la première leçon.

Sur la page **Contact**, vérifiez la nouvelle adresse. Revenez à l’accueil et ouvrez **Ma collection**. La liste ne contient qu’une entrée, **Mon entrée**.

<details>
  <summary>Une ancienne page est encore en ligne ?</summary>
  <p>Lors d’un transfert manuel, ajouter de nouveaux fichiers peut laisser les anciens sur le serveur. Par exemple, si vous aviez déjà publié <strong>Mon autre entrée</strong>, vérifiez que le dossier <code>ma-collection/mon-autre-entree</code> a bien été retiré chez votre hébergeur. L’<a href="/fr/features/sitemap-and-server-settings/#tester-une-erreur-404">adresse de la page doit renvoyer une erreur 404</a>.</p>
</details>

Quand **Mon autre entrée** sera prête, supprimez `draft.webt` de son dossier, générez à nouveau le site et publiez-le.
