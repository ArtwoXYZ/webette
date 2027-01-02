# Titres et descriptions

Par défaut, le nom du dossier d’une [entrée](/fr/reference/glossary/#entree) donne son titre. Ainsi, sur la page qui correspond à `01 Mon entrée`, vous lisez **Mon entrée**.

Pour changer ce titre tout en gardant l’adresse de la page, vous pouvez ajouter un fichier `name.webt` au dossier.

## Changer le titre

Dans `Ma collection/01 Mon entrée`, créez `name.webt` à côté de `01 Texte.md`. Écrivez uniquement le titre que vous voulez afficher.

```text
Mettre du texte en gras
```

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Texte.md</span><span class="new">name.webt</span></div>
  <div class="paper"><b>Mettre du texte en gras</b><span>Pour modifier ce texte, ouvrez le fichier 01 Texte.md.</span></div>
  <figcaption>Le titre a changé. Le dossier s’appelle toujours 01 Mon entrée et l’adresse se termine toujours par /mon-entree/.</figcaption>
</figure>

Avec le [thème](/fr/reference/glossary/#theme) de **Mon site**, vous retrouvez ce titre à deux endroits. Il apparaît en haut de la page de l’entrée et dans la liste de **Ma collection**. Un lien que vous avez écrit vous-même dans un bloc de texte garde le libellé que vous lui avez donné.

Pour changer le titre d’une collection, placez `name.webt` directement dans le dossier de la collection.

## Ajouter une description

Une description résume le contenu d’une entrée ou d’une collection. Dans le dossier `01 Mon entrée`, créez `description.webt` et écrivez cette phrase.

```text
Deux astérisques de chaque côté du texte à mettre en gras.
```

Dans **Mon site**, ouvrez **Ma collection**. Le résumé apparaît sous le lien **Mettre du texte en gras**.

Le thème choisit où afficher cette description. Il peut aussi s’en servir pour décrire la page aux moteurs de recherche. Pour ajouter un paragraphe au texte de l’entrée elle-même, écrivez-le dans `01 Texte.md`.

## Vérifier le titre et le résumé

> [!CHECK]
> Le résumé s’affiche à la fin de la page de l’entrée ? Si le fichier s’appelle `description.webt.txt`, webette le lit comme un bloc de texte. Renommez-le en `description.webt`.

Si le titre ou le résumé manque, vérifiez que le fichier est dans le dossier de l’entrée concernée. Regardez aussi l’index de la collection. Votre thème peut afficher le résumé uniquement dans la liste.

Si vous développez le thème, voici [comment afficher le titre et la description dans le layout](/fr/features/templates-and-layouts/#titre-et-description).
