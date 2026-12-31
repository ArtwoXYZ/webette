# Changer un titre sans changer l’adresse

Vous avez partagé `/ma-collection/mon-entree/`. Vous voulez maintenant donner le titre « Mes premiers semis » à cette [entrée](/fr/reference/glossary/#entree). Gardez le dossier `Ma collection/01 Mon entrée` de [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel) et son nom actuel.

## Changer le titre

Créez `name.webt` à côté de `01 Texte.md`. Dans ce [fichier .webt](/fr/reference/glossary/#fichier-webt), écrivez le nouveau titre sur une ligne.

```text
Mes premiers semis
```

Dans **Test → Site web → Ma collection**, suivez le lien **Mes premiers semis**. Vous devez retrouver le nouveau titre sur la page et la même adresse dans la barre du navigateur.

Vous pouvez aussi placer un `name.webt` dans le dossier d’une collection.

## Ajouter une description

Créez `description.webt` dans ce même dossier. Écrivez une phrase en texte brut. Dans la cartouche du manuel, elle apparaît sous le lien dans la liste.

```text
Le matériel pour faire pousser trois plants sur une étagère.
```

## Utiliser les deux champs dans un template

Si votre thème continue à afficher « Mon entrée », cherchez `{{entry.name}}` dans le [layout de l’entrée](/fr/reference/template-context/#entree). Pour montrer le titre personnalisé et ajouter le résumé au-dessus du texte, remplacez le titre par ce bloc.

```hbs
<h1>{{displayName entry}}</h1>
{{#if entry.description}}
  <p>{{entry.description}}</p>
{{/if}}
```

Pour une collection, utilisez `{{displayName collection}}`. Pour changer aussi l’adresse, consultez [le calcul du slug](/fr/reference/names-and-addresses/#calcul-du-slug) avant de renommer le dossier.
