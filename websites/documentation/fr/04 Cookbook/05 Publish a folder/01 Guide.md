# Mettre le site en ligne

Dans l’exercice, **Ma collection** contient deux entrées. La seconde porte encore le fichier `draft.webt`. Vous allez vérifier que seule la première part chez l’hébergeur.

Vous publiez votre propre site ? Faites la même vérification avec une entrée publique et, si vous en avez, un brouillon.

**Générer** crée les pages sur votre ordinateur. **Publier** prépare la version que vous pouvez envoyer à un hébergeur, le service qui rend les pages accessibles sur le Web.

Vous pouvez déjà préparer une copie sans avoir choisi d’hébergeur. Pour la [mise en ligne](/fr/reference/glossary/#publication), choisissez un hébergeur qui accepte les sites en HTML et vous permet de déposer vos fichiers.

## Préparer une copie

1. Si **Test** est en cours, cliquez sur **Stop**. Si vous avez déjà une adresse publique, saisissez-la dans **Réglages → Réglages du site → Informations du site**. [À quoi sert cette adresse ?](/fr/features/sitemap-and-server-settings/#adresse-publique)
2. Choisissez **Publier → Préparer une copie…**. L’application régénère le site à partir des originaux, même si vous n’avez pas cliqué sur **Générer**.
3. Choisissez un dossier en dehors de `mon-site`. L’application y crée un nouveau dossier dont le nom commence par `mon-site-web-` et se termine par la date et l’heure. Les autres fichiers du dossier choisi restent en place.

Ouvrez la copie. Le premier fichier à repérer est `index.html`. Il contient l’accueil que vous avez modifié dans la première leçon.

<figure class="example assembly delivery">
  <label><input type="checkbox"> Comparer la copie avec l’aperçu de Test</label>
  <div class="files listed"><b>Vos originaux</b><span class="folder">index</span><span class="folder">_templates</span><span class="folder">Ma page</span><span class="folder">Ma collection</span><span class="folder inside">01 Mon entrée</span><span class="folder inside">02 Mon autre entrée</span></div>
  <div class="files extra"><b>_public après Test</b><span>index.html</span><span class="folder">assets</span><span class="folder private">_model</span><span class="folder">ma-page</span><span class="folder">ma-collection</span><span class="folder inside">mon-entree</span><span class="folder inside private">mon-autre-entree</span></div>
  <div class="files"><b class="new">Copie à envoyer</b><span>index.html</span><span class="folder">assets</span><span class="folder">ma-page</span><span class="folder">ma-collection</span><span class="folder inside">mon-entree</span></div>
  <figcaption aria-live="polite"><span class="listed">Voici une partie des fichiers du site. La feuille de style de votre thème se trouve maintenant dans assets. Envoyez tout le contenu de la copie.</span><span class="extra">Après Test, _public peut contenir vos données de travail dans _model et la page du brouillon dans mon-autre-entree. La copie à envoyer ne contient ni l’un ni l’autre.</span></figcaption>
</figure>

**Avant d’envoyer quoi que ce soit**, ouvrez `ma-collection` dans cette copie. Vous devez y trouver `index.html` et le dossier `mon-entree`. Si le dossier `mon-autre-entree` est présent, [vérifiez le brouillon](/fr/concept/build-and-test/#verifier-les-fichiers-generes) dans vos originaux, puis préparez une nouvelle copie.

Vous avez deux façons d’envoyer le site. Si votre hébergeur fournit un gestionnaire de fichiers, utilisez cette copie. Si vous avez un serveur préparé pour webette, vous pouvez [publier par SFTP](#publier-par-sftp) directement depuis l’application.

> [!WARNING]
> Une [page retirée des listes](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) reste publique. Vérifiez aussi les fichiers ajoutés par vos plugins, comme `feed.xml`. Ce qui figure dans ces fichiers sera lisible en ligne, même si aucune page du site ne le montre.

Si vous publiez des photos, [vérifiez les données de localisation des originaux](/fr/features/images/#choisir-une-taille) avant l’envoi.

## Envoyer les fichiers à un hébergeur

Dans le gestionnaire de fichiers de votre hébergeur, ouvrez le dossier qui correspond à votre domaine. Si un site existe déjà, conservez-en une sauvegarde et préparez le nouveau à part.

Transférez le **contenu** de la copie.

Placez `index.html` directement dans le dossier du domaine. Les liens de l’exercice commencent par `/`. Sur `example.org/blog/`, le lien `/ma-collection/` ouvrirait donc `example.org/ma-collection/`. Pour utiliser le thème tel quel, publiez à la racine du domaine ou d’un sous-domaine comme `blog.example.org`.

Pour publier une modification, refaites une copie, remplacez l’ancienne version et vérifiez que les pages supprimées ne sont plus accessibles.

## Publier par SFTP

Avec [SFTP](/fr/reference/glossary/#sftp), l’application envoie directement les fichiers à votre hébergeur.

Cette autre méthode demande un [serveur préparé pour webette](https://tangled.org/artwo.xyz/webette/blob/main/docs/hosting.md). L’administrateur vous fournit le domaine et l’alias SSH qui désigne ce serveur sur votre ordinateur.

1. Choisissez **Publier → Publier par SFTP…** et remplissez les deux champs.
2. Cliquez sur **Voir les changements**. Vérifiez le domaine, les ajouts, les modifications et surtout les retraits.
3. Cliquez sur **Publier** pour envoyer cette version. Si vous venez de corriger un fichier, annulez et relancez la vérification pour l’inclure.

Pour annuler le dernier envoi, choisissez **Publier → Version précédente…**, relisez la liste et cliquez sur **Rétablir**.

## Vérifier la mise en ligne

Ouvrez l’adresse publique dans une fenêtre privée, suivez le lien d’une entrée et rechargez la page.

Dans l’exercice, `/ma-collection/mon-entree/` doit afficher votre texte. Essayez ensuite `/ma-collection/mon-autre-entree/` et `/_model/site.json` sur le même domaine. Les deux doivent donner une [erreur 404](/fr/features/sitemap-and-server-settings/#tester-une-erreur-404).

Si l’ancienne entrée s’affiche encore, vérifiez ce qui reste chez l’hébergeur. Ajouter `draft.webt` chez vous ne retire pas une page déjà en ligne.

Pour les prochaines modifications, reprenez vos originaux dans **mon-site**. La copie envoyée à l’hébergeur restera en ligne jusqu’à votre prochaine publication.
