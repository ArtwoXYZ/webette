# Tester un brouillon et générer le site

Vous voulez publier la première [entrée](/fr/reference/glossary/#entree) et continuer à travailler sur la seconde. webette peut vous montrer les deux dans l’aperçu et n’en garder qu’une dans le site à publier.

## Tester un brouillon

Dans la collection, ouvrez le dossier `02 Mon autre entrée`. Créez-y un fichier vide nommé `draft.webt`. Sa présence suffit à marquer toute l’entrée comme brouillon.

<figure class="example">
  <div class="files"><b>02 Mon autre entrée</b><span>01 Texte.md</span><span>description.webt</span><span class="new">draft.webt</span></div>
  <div class="paper"><b>Test</b><span class="sample-link">Mon entrée</span><span class="sample-link">Mon autre entrée</span><small>Des nouvelles de mes semis.</small></div>
  <figcaption>Par défaut, l’aperçu inclut les brouillons pour que vous puissiez les relire.</figcaption>
</figure>

Avec **Test**, ouvrez **Ma collection** sur le site. Les deux liens sont toujours là. Si le second manque, vérifiez [les réglages de l’aperçu](/fr/reference/site-settings/#apercu).

> [!WARNING]
> Avec le nom `draft.webt.txt`, votre entrée sera publiée. Vérifiez que le fichier s’appelle exactement `draft.webt`.

## Vérifier les fichiers générés

Dans l’application webette, cliquez sur **Stop**, puis sur **Générer**. Choisissez **Ouvrir le dossier**. Vous voyez maintenant les fichiers que webette vient de fabriquer.

Vous venez d’ouvrir `_public`. Utilisez ce dossier pour vérifier le résultat. La copie à transmettre à l’hébergeur se prépare séparément.

Ouvrez `ma-collection`. Il reste un seul dossier d’entrée, `mon-entree`. C’est l’effet du brouillon.

<figure class="example">
  <div class="files"><b>Vos entrées</b><span class="folder">01 Mon entrée</span><span class="folder">02 Mon autre entrée</span></div>
  <div class="files"><b>Après Générer</b><span>index.html</span><span class="folder">mon-entree</span></div>
  <figcaption>Dans la version générée, index.html contient la liste et mon-entree contient la première page. La seconde entrée reste dans vos originaux.</figcaption>
</figure>

**Laissez `draft.webt` en place pour la prochaine leçon.** Vous publierez la seconde entrée le jour où vous retirerez ce fichier et enverrez une nouvelle version du site.

> [!CHECK]
> Les deux dossiers sont encore là après **Générer** ? Dans vos originaux, vérifiez que `draft.webt` est à côté de `01 Texte.md` dans `02 Mon autre entrée`. Corrigez son nom ou sa place, puis relancez **Générer**.

## Quel dossier garder ?

Conservez et sauvegardez **mon-site**. C’est votre travail, avec les textes, les images et le thème.

`_public` contient le résultat du dernier aperçu ou de la dernière génération. C’est ici que le moteur range aussi `_model`, ses données de travail. On peut y retrouver vos chemins de fichiers, vos textes et, après **Test**, des brouillons.

Gardez `_public` sur votre ordinateur. Pour mettre le site en ligne, utilisez [**Publier → Préparer une copie**](/fr/cookbook/publish-a-folder/). Pour corriger un texte, modifiez le bloc d’origine. La prochaine génération remplacera toute correction faite dans `_public`.

> [!NOTE]
> Si vos entrées utilisent les dates automatiques de webette, incluez le dossier `_public/_model` dans votre sauvegarde privée. Il conserve [les dates des entrées présentes à la dernière génération](/fr/reference/model-and-history/#changer-d-ordinateur).
