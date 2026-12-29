## Dessiner un thème

### Un en-tête pour tout le site

Les modèles de pages sont des fichiers HTML écrits avec Handlebars, dans `_templates`. Placez le titre et le menu du site dans un fragment commun. Une modification se verra sur toutes les pages qui l’utilisent.

### Une mise en page pour les photos

Utilisez une grille pour les albums et une seule colonne pour les récits. Le fichier `webette.config.ts` indique à webette quel modèle utiliser pour chaque page ou rubrique.

### Des fonctions dans les modèles

Les fonctions fournies avec webette savent notamment afficher une date, choisir la taille d’une image ou retrouver une page par son nom.

### Une cartouche à partager

Gardez les modèles, les styles et quelques pages d’exemple dans un dossier de site. Une cartouche est une archive ZIP qui contient un tel site et son étiquette. On l’ouvre dans **Dossier**, puis **Insérer une cartouche**.
