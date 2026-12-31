Dans [Mica](/assets/portfolio/), le fond passe du bleu à l’ocre entre les deux premières séries. L’extension calcule ces couleurs pendant la génération du site.

Ajoutez `"_plugins/image-color/image-color.js"` à la liste `plugins` dans `webette.config.ts`. Le modèle d’une page peut alors utiliser la valeur `{{entry.imageColor}}`. Le fichier README donne un exemple complet.

La [cartouche Portfolio](/fr/starters/portfolio/) contient déjà cette extension.
