# Ajouter une entrée à une collection

Pour le moment, l’[index](/fr/reference/glossary/#index) de **Ma collection** propose un seul lien, **Mon entrée**. Vous allez ajouter **Mon autre entrée**. Chacune aura sa propre adresse et l’index proposera deux liens.

Reprenez [Mon site](/fr/concept/start/#reprendre-demain). Lancez **Test** si besoin, puis ouvrez **Site web → Ma collection**. Gardez cet index ouvert dans le navigateur.

## Créer une deuxième entrée

1. Dans la console, cliquez sur **Dossier**. Dans `Ma collection`, créez le dossier `02 Mon autre entrée` à côté de `01 Mon entrée`.
2. Donnez à cette [entrée](/fr/reference/glossary/#entree) son premier bloc. Enregistrez le texte suivant dans `Ma collection/02 Mon autre entrée/01 Texte.md`.

```md
J’ai commencé un potager sur le balcon.

## Les premières feuilles

Trois graines ont germé dans une **boîte à œufs**.
```

Ouvrez **Mon autre entrée** depuis l’index.

Le titre vient du nom de l’entrée. Tout le reste, y compris l’intertitre, vient d’un seul bloc. En [Markdown](/fr/features/augmented-markdown/#ecrire-du-texte), les deux `#` créent un intertitre et les doubles astérisques mettent les mots en gras.

## Ajouter un résumé

Le résumé est une information sur l’entrée. Dans le thème du manuel, il apparaît sous son titre dans l’index de la collection. Créez `description.webt` à côté de `01 Texte.md` et écrivez cette phrase en texte brut.

```text
Des nouvelles de mes semis.
```

Retournez à **Ma collection**. Le résumé apparaît sous **Mon autre entrée**. Ouvrez cette entrée pour vérifier que son texte est resté tel quel.

> [!TIP]
> Le résumé apparaît à la fin du texte ? [Vérifiez le nom complet du fichier](/fr/concept/everything-is-a-folder/#enregistrer-le-bon-fichier). webette lit `description.webt.txt` comme un bloc de texte. Renommez-le en `description.webt`.

![L’index de Ma collection affiche deux liens. Le résumé « Des nouvelles de mes semis. » apparaît sous le deuxième.](block: 02 Articles.png)

## Changer l’ordre

L’adresse de l’entrée se termine par `/ma-collection/mon-autre-entree/`. Remplacez le `02` du dossier par `00`.

Revenez à l’index. L’entrée est passée en tête et son adresse est restée la même. Rétablissez `02` pour la suite.

Dans cette collection, le numéro du dossier fixe l’ordre des entrées. Pour changer le titre sans changer l’adresse, [écrivez le nouveau titre dans `name.webt`](/fr/features/names-and-descriptions/#changer-le-titre).

Vous pouvez maintenant [garder cette entrée en brouillon](/fr/concept/build-and-test/#tester-un-brouillon).
