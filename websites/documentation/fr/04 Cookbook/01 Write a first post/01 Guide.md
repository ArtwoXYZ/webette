# Écrire un article

Reprenez [Mon site](/fr/concept/start/#reprendre-demain). Lancez **Test** si besoin, puis choisissez **Site web → Articles**. La liste contient un seul article, **Mon article**. Laissez-la ouverte.

## Créer un deuxième article

1. Dans la console, cliquez sur **Dossier**. Dans `Articles`, créez `02 Mon autre article` à côté de `01 Mon article`.
2. Enregistrez le texte suivant dans `Articles/02 Mon autre article/01 Texte.md`.

```md
J’ai commencé un potager sur le balcon.

## Les premières feuilles

Trois graines ont germé dans une **boîte à œufs**.
```

Ouvrez **Mon autre article** dans la liste. Le dossier donne son titre à la page. Les deux `#` créent un intertitre et les doubles astérisques mettent les mots en gras. C’est du [Markdown](/fr/features/augmented-markdown/#ecrire-du-texte).

## Ajouter un résumé

À côté de `01 Texte.md`, [créez `description.webt`](/fr/concept/everything-is-a-folder/#enregistrer-le-bon-fichier). Ce petit fichier sert à la présentation de l’article. Écrivez une seule phrase en texte brut.

```text
Des nouvelles de mes semis.
```

Retournez à **Articles**. La phrase apparaît sous **Mon autre article** dans la liste. Elle ne s’ajoute pas au texte de la page.

![Dans Articles, seul Mon autre article porte le résumé « Des nouvelles de mes semis. ».](block: 02 Articles.png)

## Changer l’ordre

L’adresse de la nouvelle page se termine par `/articles/mon-autre-article/`. Remplacez le `02` du dossier par `00`. Retournez à la liste. L’article est passé en tête et son lien fonctionne toujours. Rétablissez `02` pour la suite.

Le numéro règle l’ordre sur ce site. Pour changer le titre sans changer l’adresse, [écrivez le nouveau titre dans name.webt](/fr/features/names-and-descriptions/#changer-le-titre).

Vous voulez garder cet article pour vous quelques jours ? [Faites-en un brouillon](/fr/concept/build-and-test/#tester-un-brouillon).
