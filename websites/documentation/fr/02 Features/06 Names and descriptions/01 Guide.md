# Changer un titre sans changer l’adresse

Vous avez partagé `/articles/mon-article/`. Vous voulez maintenant afficher « Mes premiers semis » sur la page. Gardez le dossier `Articles/01 Mon article` de [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel) et son nom actuel.

## Changer le titre

Créez un fichier `name.webt` à côté de `01 Texte.md`. Écrivez le nouveau titre sur une ligne.

```text
Mes premiers semis
```

Dans **Test → Site web → Articles**, suivez le lien **Mes premiers semis**. Vous devez retrouver le nouveau titre sur la page et la même adresse dans la barre du navigateur. Vous pouvez aussi placer un `name.webt` dans le dossier d’une rubrique.

## Ajouter une description

Créez `description.webt` dans ce même dossier. Écrivez une phrase en texte brut. Dans la cartouche du manuel, elle apparaît sous le lien dans la liste.

```text
Le matériel pour faire pousser trois plants sur une étagère.
```

## Utiliser les deux champs dans un template

Si votre thème continue à afficher « Mon article », cherchez `{{entry.name}}` dans le [layout de la page](/fr/reference/template-context/#entree). Pour montrer le titre personnalisé et ajouter le résumé au-dessus du texte, remplacez le titre par ce bloc.

```hbs
<h1>{{displayName entry}}</h1>
{{#if entry.description}}
  <p>{{entry.description}}</p>
{{/if}}
```

Pour une collection, utilisez `{{displayName collection}}`. Pour changer aussi l’adresse, consultez [le calcul du slug](/fr/reference/names-and-addresses/#calcul-du-slug) avant de renommer le dossier.
