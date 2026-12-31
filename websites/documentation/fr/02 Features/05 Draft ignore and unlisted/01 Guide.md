# Brouillons et visibilité

Vous avez écrit une [entrée](/fr/reference/glossary/#entree). Faut-il déjà publier sa page ? La proposer dans la liste de la collection ? Y laisser toutes les photos ?

## Choisir un fichier

Les fichiers `draft.webt` et `unlisted.webt` agissent sur l’entrée entière. Avec `ignore.webt`, vous pouvez écarter un seul bloc.

| Vous voulez… | Dans le dossier de l’entrée |
| --- | --- |
| Préparer la page pour plus tard | Créez un fichier vide `draft.webt`. |
| Publier la page sans la proposer dans la liste | Créez un fichier vide `unlisted.webt`. |
| Masquer le bloc photo, sans empêcher les autres usages de l’image | Inscrivez son nom dans [`ignore.webt`](#ecarter-un-bloc). La photo peut rester dans le texte. |

> [!WARNING]
> Pour garder toute une collection en brouillon, mettez `draft.webt` **dans chaque entrée**. Un seul fichier à la racine de la collection laisse ses entrées en ligne. L’index de la collection peut aussi avoir son propre contenu.

## Garder un brouillon

Avec `draft.webt`, vous pouvez encore ouvrir l’entrée dans l’aperçu si [les brouillons sont inclus](/fr/reference/site-settings/#apercu). Quand vous cliquez sur **Générer**, webette laisse cette entrée de côté. Même avec son adresse, un visiteur ne pourra pas ouvrir sa page dans la nouvelle version du site.

Retirez `draft.webt` quand l’entrée est prête. Publiez le site à nouveau pour que les visiteurs voient la page.

> [!WARNING]
> Si une ancienne version de l’entrée est déjà en ligne, créer un brouillon sur votre ordinateur ne la retire pas du serveur. Vérifiez les suppressions lors de la prochaine publication.

## Partager une page par son adresse

Dans cet exemple, les deux entrées sont publiées. Vous voulez garder la seconde en ligne et retirer son lien de la liste.

<figure class="example assembly">
  <label><input type="checkbox"> Ajouter unlisted.webt dans « Mon autre entrée »</label>
  <div class="paper"><b>Ma collection</b><span class="sample-link">Mon entrée</span><span class="sample-link listed">Mon autre entrée</span></div>
  <div class="paper"><b>Mon autre entrée</b><span>Mes semis ont leurs premières feuilles.</span></div>
  <figcaption aria-live="polite"><span class="listed">Les deux entrées sont dans la liste.</span><span class="extra">Le deuxième lien a disparu de la liste.</span> La page « Mon autre entrée » reste accessible dans les deux cas.</figcaption>
</figure>

Choisissez une entrée déjà publique pour l’essai. Ouvrez-la dans l’aperçu et copiez son adresse. Ajoutez un fichier vide `unlisted.webt` dans le dossier de l’entrée. Le lien disparaît de la liste.

Collez l’adresse dans votre navigateur. Vous retrouvez la page. Pour rétablir son lien dans la liste, retirez `unlisted.webt`.

Après la publication, partagez l’adresse de la page sur votre site en ligne. L’adresse de l’aperçu ne fonctionne que sur votre ordinateur.

> [!WARNING]
> Cette page reste publique. Toute personne qui reçoit l’adresse peut la transmettre. Un lien que vous avez écrit vous-même dans un texte continue aussi de fonctionner.

[Que se passe-t-il si on place ce fichier dans une collection entière ?](/fr/reference/webette-files/#unlisted-webt)

## Écarter un bloc

Votre entrée contient `01 Texte.md` et `02 Photo.jpg`. Pour laisser le texte seul sur la page, créez `ignore.webt` à côté de ces deux fichiers. Écrivez-y le nom complet de la photo.

```text
02 Photo.jpg
```

Pour écarter plusieurs blocs, inscrivez un nom par ligne. Pour faire réapparaître la photo, effacez sa ligne.

Si la photo est [insérée directement dans un texte](/fr/features/images/#placer-la-photo-dans-le-texte), elle peut encore apparaître à cet endroit. Une photo écartée peut aussi être copiée sur le site. Gardez les documents privés hors du dossier du site.

[Voir les règles de lecture de la liste dans ignore.webt](/fr/reference/webette-files/#ignore-webt).
