# Mots-clés et dates

Ajoutez un fichier `tag.webt` dans l’entrée et écrivez un mot-clé par ligne. Un billet peut appartenir à plusieurs thèmes.

```text
photographies
lettres
le fleuve
```

Le modèle peut lire `entry.tags` et transformer ces mots en liens. Si les pages de mots-clés sont activées, les lecteurs peuvent retrouver les articles du même thème sur tout le site ou dans une collection. Le dossier `_templates/layout` du tutoriel contient des exemples.

Les pages hors menu restent absentes des listes de mots-clés. Deux mots-clés comme `C#` et `C++`, que webette raccourcirait de la même façon, reçoivent des adresses distinctes. Utilisez `tagRoute` pour construire le bon lien.

## Affichez les mots-clés

```hbs
{{#each entry.tags}}
  <span>{{this}}</span>
{{/each}}
```

Les cartouches fournies laissent la génération de ces pages désactivée. Vous pouvez déjà montrer les mots-clés en texte simple. Avant d’ajouter des liens, préparez leurs modèles et activez les pages correspondantes.

## Conservez la date d’un ancien billet

webette retient la première génération d’une entrée et la dernière modification de son contenu. Pour reprendre les dates d’une publication antérieure, installez l’[extension Dates des pages](/fr/features/plugins/).

Écrivez par exemple `2026-10-14` dans `created.webt` et la date de la dernière révision dans `updated.webt`. Vous pouvez aussi préciser l’heure et le fuseau, comme dans `2026-10-14T18:30:00+02:00`. La révision doit avoir lieu à la date de publication ou plus tard.

Ces dates servent aux modèles, au classement chronologique et au plan du site. Retirez l’un des deux fichiers pour rétablir le calcul automatique de la date correspondante.
