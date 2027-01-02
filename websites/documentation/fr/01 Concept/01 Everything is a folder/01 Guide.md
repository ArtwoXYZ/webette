# Une entrée, plusieurs blocs

Vous aimeriez que vos visiteurs puissent vous contacter depuis la page d’accueil. Pour cela, vous allez créer une [entrée](/fr/reference/glossary/#entree) directement dans le [dossier du site](/fr/reference/glossary/#dossier-du-site), en dehors de toute collection.

## Créer une page de contact

Laissez **Test** en marche et cliquez sur **Dossier** dans la console. Dans `mon-site`, créez un dossier `Contact` à côté de `Ma collection`.

<figure class="example">
  <div class="files"><b>mon-site</b><span class="folder">index</span><span class="folder">Ma collection</span><span class="folder new">Contact</span></div>
  <div class="files"><b>Contact</b><span class="new">01 Texte.md</span></div>
  <figcaption>Le dossier donne son titre à la page. Le fichier lui donne son texte.</figcaption>
</figure>

Dans `Contact`, créez un fichier texte nommé `01 Texte.md`. Écrivez-y cette phrase et enregistrez.

```md
Vous pouvez me joindre à bonjour@example.org.
```

> [!NOTE]
> `01 Texte.txt` convient aussi. Par défaut, webette lit les fichiers `.txt` et `.md` comme du [Markdown](/fr/reference/glossary/#markdown).

Revenez à la page d’accueil dans votre navigateur. Le [thème](/fr/reference/glossary/#theme) de **Mon site** a ajouté un lien **Contact** dans le menu. Cliquez dessus pour lire votre phrase.

L’entrée **Contact** a pour l’instant un seul **[bloc](/fr/reference/glossary/#bloc)** de texte, `01 Texte.md`. Si vous aviez appelé le dossier `Écrivez-moi`, le lien et le titre de la page seraient **Écrivez-moi**.

## Ajouter un bloc ou une entrée ?

Vous voulez préciser quand vous répondez aux messages. Vous pouvez ajouter une phrase à la fin de `01 Texte.md` ou en faire un deuxième bloc dans la même entrée.

<figure class="example assembly">
  <label><input type="checkbox"> Ajouter un deuxième bloc à l’entrée Contact</label>
  <div class="files"><b>Contact</b><span>01 Texte.md</span><span class="extra new">02 Suite.md</span></div>
  <div class="paper" aria-live="polite"><b>Contact</b><small>/contact/</small><span>Vous pouvez me joindre à bonjour@example.org.</span><span class="extra">Je réponds le mercredi.</span></div>
  <figcaption>Cochez la case pour voir la deuxième phrase apparaître. La page garde son titre et son adresse.</figcaption>
</figure>

À vous de jouer ! Dans `Contact`, créez le fichier `02 Suite.md` et écrivez « Je réponds le mercredi. » Enregistrez le fichier. Le numéro `02` place ce bloc après le premier.

Les deux blocs s’affichent sur la même page. Pour obtenir une autre page avec sa propre adresse, vous créerez une autre **entrée**.

## Deux blocs du même nom

Deux fichiers de votre site s’appellent `01 Texte.md`. Comment savoir lequel ouvrir pour changer votre adresse de contact ?

<figure class="locations">
  <div><span class="folder">Contact</span><span>01 Texte.md</span><em>Votre adresse de contact</em></div>
  <div><span class="folder">Ma collection</span><span class="folder">01 Mon entrée</span><span>01 Texte.md</span><em>Le texte de Mon entrée</em></div>
</figure>

Dans `mon-site`, ouvrez le dossier `Contact`, puis le fichier `01 Texte.md`. C’est ce qu’indique le [chemin](/fr/reference/glossary/#chemin) `Contact/01 Texte.md`.

## Mettre un mot en gras

Dans un fichier `.md`, vous pouvez [mettre votre texte en forme avec le Markdown](/fr/features/augmented-markdown/#ecrire-du-texte). Pour mettre un mot en gras, ajoutez deux astérisques de chaque côté.

Essayez avec le mot « mercredi ». Ouvrez `Contact/02 Suite.md`, modifiez la phrase et enregistrez.

```md
Je réponds le **mercredi**.
```

Sur la page **Contact**, vous lisez maintenant « Je réponds le **mercredi**. »
