# Une entrée, plusieurs blocs

Ajoutons une page de contact. Elle aura son propre lien sur l’accueil, à côté de **Ma collection**. Pour cela, créez une [entrée](/fr/reference/glossary/#entree) hors collection, directement dans le [dossier du site](/fr/reference/glossary/#dossier-du-site).

## Créer Ma page

Avec **Test** en marche, cliquez sur **Dossier** pour ouvrir `mon-site`. Créez-y un dossier nommé `Ma page`, au même niveau que `Ma collection`.

<figure class="example">
  <div class="files"><b>mon-site</b><span class="folder">index</span><span class="folder">Ma collection</span><span class="folder new">Ma page</span></div>
  <div class="files"><b>Ma page</b><span class="new">01 Texte.md</span></div>
  <figcaption>Ce schéma ne montre que les dossiers de contenu. Ma page et Ma collection sont au même niveau. Le bloc 01 Texte.md appartient à Ma page.</figcaption>
</figure>

Dans `Ma page`, créez un fichier texte nommé `01 Texte.md`. Écrivez cette phrase et enregistrez.

```md
Vous pouvez me joindre à bonjour@example.org.
```

> [!NOTE]
> `01 Texte.txt` convient aussi. Par défaut, webette lit les fichiers `.txt` et `.md` comme du [Markdown](/fr/reference/glossary/#markdown).

Ouvrez l’accueil dans l’aperçu. Le menu propose maintenant **Ma page**. Suivez ce lien pour lire votre phrase. Le dossier a donné son titre à la page, le fichier a fourni le texte.

## Ajouter un bloc ou une entrée ?

Vous voulez préciser le jour où vous répondez. Cette information fait partie de la même entrée. Vous pouvez l’écrire dans le premier fichier ou en faire un deuxième **[bloc](/fr/reference/glossary/#bloc)**.

Les blocs sont les éléments qu’on assemble pour composer une entrée. Si vous ajoutez une photo et un enregistrement à votre texte, vous obtenez trois blocs, toujours dans la même entrée.

<figure class="example assembly">
  <label><input type="checkbox"> Ajouter un deuxième bloc dans cet exemple</label>
  <div class="files"><b>Ma page</b><span>01 Texte.md</span><span class="extra new">02 Suite.md</span></div>
  <div class="paper" aria-live="polite"><b>Ma page</b><small>/ma-page/</small><span>Vous pouvez me joindre à bonjour@example.org.</span><span class="extra">Je réponds le mercredi.</span></div>
  <figcaption>Cochez la case pour ajouter une phrase à la page. Le titre et l’adresse restent les mêmes.</figcaption>
</figure>

Pour obtenir ce résultat dans votre site, ajoutez `02 Suite.md` dans `Ma page` et écrivez « Je réponds le mercredi. » Le `02` place la réponse après le premier bloc.

Si vous voulez une autre page avec sa propre adresse, créez une autre **entrée**.

## Deux blocs du même nom

Deux entrées peuvent contenir un fichier qui porte le même nom. C’est le dossier où se trouve le bloc qui indique à quelle entrée il appartient.

<figure class="locations">
  <div><span class="folder">Ma page</span><span>01 Texte.md</span><em>Votre adresse de contact</em></div>
  <div><span class="folder">Ma collection</span><span class="folder">01 Mon entrée</span><span>01 Texte.md</span><em>Le texte sur les semis</em></div>
</figure>

Dans le manuel, on abrège parfois la première ligne en `Ma page/01 Texte.md`. Ce [chemin](/fr/reference/glossary/#chemin) se lit à partir du dossier du site. Le signe `/` sépare le dossier du fichier qu’il contient.

## Texte ou consigne ?

Dans `01 Texte.md`, le numéro `01` fixe la place du bloc. L’extension `.md` indique que vous pouvez mettre en forme le texte en [Markdown](/fr/features/augmented-markdown/#ecrire-du-texte).

Un [fichier .webt](/fr/reference/webette-files/) peut donner une consigne à webette. Par exemple, `description.webt` fournit le résumé d’une entrée. Si vous l’appelez `description.webt.txt`, webette le lit comme un bloc de texte supplémentaire.
