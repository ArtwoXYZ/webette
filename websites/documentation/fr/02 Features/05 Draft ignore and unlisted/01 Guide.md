# Brouillons et visibilité

Vous pouvez continuer à travailler sur une [entrée](/fr/reference/glossary/#entree) sans publier sa page. Vous pouvez aussi publier la page et choisir si son lien apparaît dans les listes du site.

## Choisir un fichier

Les fichiers `draft.webt` et `unlisted.webt` agissent sur l’entrée entière. Avec `ignore.webt`, vous pouvez écarter un seul bloc.

| Vous voulez… | Dans le dossier de l’entrée |
| --- | --- |
| Préparer la page pour plus tard | Créez un fichier vide `draft.webt`. |
| Publier la page sans la proposer dans la liste | Créez un fichier vide `unlisted.webt`. |
| Écarter une image de la liste des blocs à afficher | Inscrivez son nom dans [`ignore.webt`](#ecarter-un-bloc). L’image peut rester dans le texte. |

> [!WARNING]
> Pour garder toute une collection en brouillon, mettez `draft.webt` **dans chaque entrée**. Un seul fichier dans le dossier de la collection laisse ses entrées en ligne. L’index de la collection peut aussi avoir son propre contenu.

## Garder un brouillon

Avec `draft.webt`, vous pouvez encore ouvrir l’entrée dans l’aperçu si [les brouillons sont inclus](/fr/reference/site-settings/#apercu). Quand vous cliquez sur **Générer**, webette laisse cette entrée de côté. Même avec son adresse, un visiteur ne pourra pas ouvrir sa page dans la nouvelle version du site.

Dans la cartouche **Mon site**, la mention **Brouillon** apparaît dans la liste et en haut de la page. [Le thème choisit comment signaler les brouillons](/fr/developers/templates/#partager-le-rendu-entre-les-layouts). Même si le vôtre ne les signale pas, `draft.webt` a le même effet.

Quand l’entrée est prête, retirez `draft.webt`. Cliquez sur **Générer**, puis [mettez le site à jour chez votre hébergeur](/fr/cookbook/publish-a-folder/).

> [!WARNING]
> Si une ancienne version de l’entrée est déjà en ligne, créer un brouillon sur votre ordinateur ne la retire pas du serveur. Vérifiez les suppressions lors de la prochaine publication.

## Partager une page par son adresse

Vous pouvez partager l’adresse d’une page sans la faire apparaître dans les listes du site. On dit que l’entrée est **[non listée](/fr/reference/glossary/#non-liste)**. Cochez la case pour voir l’effet de `unlisted.webt` sur l’index de **Ma collection**.

<figure class="example assembly">
  <label><input type="checkbox"> Ajouter unlisted.webt dans « Mon autre entrée »</label>
  <div class="paper"><b>Ma collection</b><span class="sample-link">Mon entrée</span><span class="sample-link listed">Mon autre entrée</span></div>
  <div class="paper"><b>Mon autre entrée</b><span>Une entrée peut contenir du texte et des images.</span></div>
  <figcaption aria-live="polite"><span class="listed">Les deux entrées sont dans la liste.</span><span class="extra">Le deuxième lien a disparu de la liste.</span> La page « Mon autre entrée » reste accessible dans les deux cas.</figcaption>
</figure>

Pour essayer sur votre propre site, choisissez une entrée déjà publique. Ouvrez-la dans l’aperçu et copiez son adresse. Ajoutez un fichier vide `unlisted.webt` dans le dossier de l’entrée. Le lien disparaît de la liste.

Collez l’adresse dans votre navigateur. Vous retrouvez la page. Si vous avez activé [la recherche et les filtres](/fr/reference/site-settings/#recherche-et-filtres), l’entrée disparaît aussi de `webette.json`.

Générez le site et publiez-le. Vous pouvez maintenant communiquer l’adresse de la page en ligne à vos lecteurs. Pour remettre la page dans la liste, retirez `unlisted.webt`, puis générez et publiez à nouveau le site.

> [!WARNING]
> Cette page reste publique. Toute personne qui reçoit l’adresse peut la transmettre. Un lien que vous avez écrit vous-même dans un texte continue aussi de fonctionner.

[Que se passe-t-il si on place ce fichier dans une collection entière ?](/fr/reference/webette-files/#unlisted-webt)

## Écarter un bloc

Pour masquer le bloc image de votre entrée, créez `ignore.webt` à côté de `01 Texte.md` et de `02 Le salon jaune.webp`. Écrivez-y le nom complet du fichier de l’image.

```text
02 Le salon jaune.webp
```

Pour écarter plusieurs blocs, inscrivez un nom par ligne. Pour faire réapparaître l’image, effacez sa ligne.

Si l’image est [insérée directement dans un texte](/fr/features/images/#placer-l-image-dans-le-texte), elle peut encore apparaître à cet endroit. Une image écartée peut aussi être copiée sur le site. Gardez les documents privés hors du dossier du site.

[Voir les règles de lecture de la liste dans ignore.webt](/fr/reference/webette-files/#ignore-webt).
