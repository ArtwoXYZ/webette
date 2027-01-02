# Titres et descriptions

Le titre vient du [nom du dossier](/fr/reference/names-and-addresses/), sans son numéro. Pour changer le titre en gardant la même adresse, ajoutez `name.webt` dans ce dossier.

## Changer le titre

| Titre à modifier | Emplacement |
| --- | --- |
| Site entier | [Réglages du site → Informations du site](/fr/reference/site-settings/#titre-et-adresse) |
| Collection | `name.webt` dans le dossier de la collection |
| Entrée | `name.webt` dans le dossier de l’entrée |
| Intertitre dans le texte | La ligne qui commence par `##` dans le [bloc Markdown](/fr/features/augmented-markdown/#ecrire-du-texte) |

Écrivez le titre seul dans `name.webt`. Par exemple, pour le dossier `01 Horaires`, le titre suivant conserve l’adresse `/horaires/` si l’entrée est hors collection.

```text
Horaires d’ouverture
```

Un lien écrit à la main garde son libellé. Dans un template, [`displayName`](/fr/reference/template-helpers/#noms-et-valeurs) reprend le nouveau titre.

## Ajouter une description

Dans le dossier de l’entrée ou de la collection, écrivez un résumé en texte simple dans `description.webt`.

```text
Horaires du parc en semaine, le week-end et les jours fériés.
```

Le thème peut afficher ce résumé dans une liste, sur la page ou dans sa description HTML. Pour ajouter un paragraphe au corps de la page, utilisez un bloc de texte.

## Vérifier le titre et le résumé

- Un résumé apparaît comme un bloc en bas de page ? Vérifiez l’extension. `description.webt.txt` est un fichier texte.
- Le fichier porte le bon nom mais le texte manque ? Vérifiez son emplacement et [les champs utilisés par le thème](/fr/features/templates-and-layouts/#titre-et-description).
