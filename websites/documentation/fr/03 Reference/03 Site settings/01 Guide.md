# Réglages du site

Ouvrez votre site. Dans la [console](/fr/reference/glossary/#console), choisissez **Réglages → Réglages du site**. Après chaque modification, cliquez sur **Enregistrer** et relancez **Test** ou **Générer**.

## Titre et adresse

Dans **Informations du site**, modifiez **Titre**, **Auteur**, **Langue du site** ou **Adresse du site**. Pour [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), remplacez le titre par « Mes semis ». Vous verrez ce nom sur le bandeau et dans l’onglet du navigateur.

`fr` ou `fr-CA` indique la langue du contenu. Cela laisse les boutons de la console et les textes des pages tels quels. Laissez l’adresse vide en local. Pour publier, indiquez une [adresse publique complète](/fr/features/sitemap-and-server-settings/#adresse-publique).

## Aperçu

Dans **Aperçu**, choisissez un port de 1 à 65 535 ou `0` pour en trouver un libre automatiquement.

**Voir les brouillons dans l’aperçu** règle la présence des [pages en préparation](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon) pendant **Test**. Le build normal continue à les exclure.

## Mise en page

- **Modèles** sélectionne les layouts des entrées et des collections. Une [règle de template plus précise](/fr/reference/template-context/#choix-du-layout) peut encore s’appliquer.
- **Génération** active les index automatiques, l’indentation du HTML, le masquage de la liste des médias et les [fichiers pour Apache et Nginx](/fr/features/sitemap-and-server-settings/#fichiers-pour-le-serveur).
- **Markdown** choisit comment lire les `.txt` et décaler les niveaux de titre, de −5 à 5. Avec `1`, `#` donne un titre de niveau 2.
- **Images** règle le format, la qualité de 1 à 100 et la conversion de la version par défaut. [Voir les réglages des médias](/fr/reference/media-settings/#images).

## Où sont enregistrés mes choix ?

La console écrit vos choix dans `webette.settings.json`, à côté de `webette.config.ts`. Un changement de titre et de port donne par exemple ce fichier.

```json
{
  "site": { "title": "Mes semis" },
  "serve": { "port": 0 }
}
```

Ces valeurs ont priorité sur les fichiers de configuration du site et de l’outil pour les mêmes champs. Une [option de la CLI](/fr/reference/command-line/#lancer-un-apercu) reste prioritaire pour la durée de la commande.

Emportez `webette.settings.json` avec vos sources pour retrouver vos choix ailleurs.

## Revenir en arrière

**Annuler la modification** rétablit le dernier enregistrement disponible dans `.webette/settings.previous.json`. **Par défaut** retire les choix de la rubrique en cours. Les deux actions laissent `webette.config.ts` intact.
