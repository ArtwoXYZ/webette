# Réglages du site

Ouvrez le dossier du site et choisissez **Réglages → Réglages du site**. Enregistrez votre modification, puis cliquez sur **Test** ou **Générer** pour voir le résultat. La langue de la console se règle séparément. Passer les boutons en français laisse vos pages dans leur langue d’origine.

- **Informations du site** regroupe le titre, l’auteur, l’adresse publique et le code de langue, par exemple `fr` ou `fr-CA`. Pour un projet local, laissez l’adresse vide.
- **Modèles** permet de choisir les fichiers de mise en page des entrées et des index. Une page qui a son propre modèle peut le conserver.
- **Génération** règle les index automatiques, la présentation du HTML, l’affichage du contenu des dossiers de médias et les fichiers pour Apache et Nginx.
- **Aperçu** règle le port et la présence des brouillons dans **Test**. Utilisez `0` pour chercher un port libre.
- **Markdown** règle la lecture du texte brut et le niveau des titres. Un décalage de `1` transforme un titre de niveau 1 en titre de niveau 2. La plage va de −5 à 5.
- **Images** règle le format, la qualité de 1 à 100 et la conversion de la version par défaut. Gardez les originaux dans le dossier du site.

## Où les réglages sont enregistrés

La console écrit uniquement vos choix dans `webette.settings.json`, à la racine du site. Voici le résultat après une modification du titre et du port d’aperçu.

```json
{
  "site": { "title": "Sur la jetée" },
  "serve": { "port": 0 }
}
```

Ces valeurs l’emportent sur les réglages correspondants de la [configuration du site](/fr/reference/site-configuration/) et de la [configuration de webette](/fr/reference/tool-configuration/). Une option du terminal comme `--port` reste prioritaire pour la durée de la commande.

## Revenir en arrière

**Annuler la modification** rétablit les valeurs de `.webette/settings.previous.json`. Vous pouvez revenir sur le dernier enregistrement. **Par défaut** retire vos choix pour les réglages que vous êtes en train de modifier. Le fichier d’origine `webette.config.ts` reste intact.

Pour retrouver vos réglages sur un autre ordinateur, emportez `webette.settings.json` avec le dossier du site. Gardez la copie de secours et les journaux à l’abri des regards.
