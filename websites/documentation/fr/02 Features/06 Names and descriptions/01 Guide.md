# Titres et descriptions

Le dossier s’appelle `01 Mon entrée`. Vous avez déjà partagé le lien vers cette [entrée](/fr/reference/glossary/#entree). Vous voudriez maintenant qu’on lise « Mes premiers semis » en haut de la page.

## Changer le titre

Laissez le nom du dossier tel quel. À l’intérieur, créez un fichier `name.webt`. Écrivez uniquement le titre que vous voulez afficher.

```text
Mes premiers semis
```

<figure class="example">
  <div class="files"><b>01 Mon entrée</b><span>01 Texte.md</span><span class="new">name.webt</span></div>
  <div class="paper"><b>Mes premiers semis</b><span>J’ai réservé un coin de la cuisine pour mes semis.</span></div>
  <figcaption>Un thème qui utilise le titre personnalisé affiche « Mes premiers semis ». L’adresse se termine toujours par /mon-entree/.</figcaption>
</figure>

Dans **Mon site**, vérifiez deux endroits. En haut de la page, vous lisez « Mes premiers semis ». Dans l’index de **Ma collection**, le lien porte aussi ce titre. Les deux reprennent la valeur de `name.webt`.

Un lien que vous avez écrit vous-même dans un texte conserve ses propres mots.

Le même principe s’applique à une collection. Placez `name.webt` dans le dossier de la collection pour lui donner un titre.

## Ajouter une description

Une description résume l’entrée. Pour la renseigner, ajoutez `description.webt` dans le dossier de l’entrée et écrivez une phrase.

```text
Trois pots sur le rebord de la fenêtre, du semis aux premières feuilles.
```

Le [thème](/fr/reference/glossary/#theme) décide où cette phrase apparaît. Il peut la placer sous le titre dans une liste, l’utiliser pour décrire la page aux moteurs de recherche ou laisser ce champ de côté.

Pour qu’une phrase fasse partie du texte de l’entrée, écrivez-la dans un bloc de texte.

## Vérifier le titre et le résumé

> [!CHECK]
> Le résumé s’affiche comme un paragraphe en fin de page ? Le fichier s’appelle peut-être `description.webt.txt`. Avec l’extension `.txt`, webette en fait un bloc de texte. Son nom complet doit être `description.webt`.

Si le titre ou le résumé manque, vérifiez que le fichier est dans le dossier de l’entrée concernée. Regardez aussi l’index de la collection. Certains thèmes y affichent le résumé sans le répéter sur la page de l’entrée.

Si vous développez le thème, voici [comment reprendre le titre et la description dans le layout](/fr/features/templates-and-layouts/#titre-et-description).
