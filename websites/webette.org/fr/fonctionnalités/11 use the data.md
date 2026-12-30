## Travailler avec d’autres outils

### Ajouter une recherche

Après **Générer**, ouvrez `_public/_model`. Chaque page y a son fichier JSON. Pour créer un index de recherche, votre script peut y lire les titres et les adresses. Gardez le dossier `_model` sur votre ordinateur.

### Lancer une génération depuis un script

Dans le dossier du site, lancez `webette build` pour générer les pages. Pour piloter aussi l’aperçu, `webette api` lance le service local qu’utilise la console.

### Retrouver la cause d’une erreur

Ouvrez **Réglages → Journal** dans la console. Un script peut lire les mêmes événements dans `.webette/logs.jsonl`, à raison d’un événement par ligne.
