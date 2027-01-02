# Dossiers, entrées et blocs

webette reconnaît les [entrées](/fr/reference/glossary/#entree) et les [collections](/fr/reference/glossary/#collection) au contenu des dossiers. Vous choisissez leurs noms.

## Où mettre les fichiers ?

| Contenu | Exemple de chemin depuis le dossier du site |
| --- | --- |
| Un [bloc](/fr/reference/glossary/#bloc) de texte sur l’accueil | `index/01 Texte.md` |
| Entrée hors collection | `Contact/01 Texte.md` |
| Entrée d’une collection | `Infos/01 Horaires/01 Texte.md` |
| Bloc image de la même entrée | `Infos/01 Horaires/02 Plan.png` |
| Introduction de la collection | `Infos/index/01 Texte.md` |
| Entrée d’une sous-collection | `Infos/Transports/Bus/01 Texte.md` |

Une collection regroupe un ou plusieurs dossiers d’entrées. Chaque fichier de contenu est un bloc de l’entrée ou de l’index qui le contient.

`index` est le [nom réservé par défaut](/fr/reference/names-and-addresses/#dossiers-reserves). Sans ce dossier, le thème peut quand même afficher la liste des entrées.

## Une seule page au lieu de plusieurs

Dès que webette trouve un fichier de contenu directement dans un dossier, il traite celui-ci comme une entrée. Ses sous-dossiers deviennent des blocs de cette entrée. Pour ajouter une présentation à une collection, déplacez ce fichier dans [son index](/fr/features/navigation-and-indexes/#presenter-une-collection).

Un dossier vide ou qui contient uniquement des informations comme `name.webt` ne suffit pas à créer une entrée.

## Ordre des dossiers et des fichiers

Avec le [tri par nom](/fr/reference/names-and-addresses/#ordre-de-lecture), placez un numéro devant les noms pour ordonner les blocs, les entrées et les collections. Dans un même dossier, `2` passe avant `10`. Une autre [méthode de tri](/fr/reference/site-configuration/#tri) peut donner la priorité à la date.

## Fichiers et dossiers réservés

| Nom | Rôle |
| --- | --- |
| [`webette.config.ts`](/fr/reference/site-configuration/) | Configuration du site |
| [`webette.settings.json`](/fr/reference/site-settings/) | Choix enregistrés dans la console |
| [`.webt`](/fr/reference/webette-files/) | Titres, descriptions, tags, visibilité et navigation |
| [`_assets`](/fr/features/collection-assets/) | Fichiers d’une collection utilisables par le thème |
| [`_public`](/fr/cookbook/publishing/) | Dernière génération du site, par défaut |
| [`.webette`](/fr/reference/model-and-history/) | Modèle local, historique et fichiers de travail |
