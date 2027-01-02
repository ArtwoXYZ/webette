# Tags et dates

Les tags sont des mots-clés associés à une entrée. Les dates sont calculées à la génération. Le [thème](/fr/developers/tags-in-templates/) décide où les afficher.

## Associer un tag à une entrée

Créez `tag.webt` dans le dossier de l’entrée. Écrivez un tag par ligne, sans `#`.

```text
texte
markdown
```

Le nom du fichier est au singulier. webette ignore les lignes vides et les doublons. Un `#` écrit dans le fichier ferait partie du mot-clé.

## Retrouver les entrées par tag

Selon les [réglages des tags](/fr/reference/site-configuration/#tags), webette peut créer une page par tag pour tout le site, pour chaque collection ou pour les deux. Les entrées non listées en sont exclues.

## Fixer une date

| Date | Par défaut | Avec le plugin [Dates des pages](https://hub.webette.org/fr/plugins/entry-dates/) |
| --- | --- | --- |
| Création | Première génération qui inclut l’entrée | `created.webt` |
| Modification | Dernière modification détectée dans le contenu | `updated.webt` |

**Test** et **Publier** ne fixent pas la date de création. Un changement de tags seul laisse les dates intactes. Pour les conserver en changeant d’ordinateur, copiez aussi [l’historique](/fr/reference/model-and-history/#changer-d-ordinateur).

Avec le plugin installé, écrivez la date dans le fichier correspondant, à côté des blocs. `2025-03-08` donne minuit UTC. Pour indiquer une heure locale avec son décalage, utilisez par exemple `2025-03-08T14:00:00+01:00`.
