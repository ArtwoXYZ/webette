# Réglages du site

Ouvrez votre site. Dans la [console webette](/fr/reference/glossary/#console), choisissez **Réglages → Réglages du site**. Après chaque modification, cliquez sur **Enregistrer** et relancez **Test** ou **Générer**.

## Titre et adresse

**Informations du site** rassemble le titre, l’auteur, la langue et l’adresse du site. Ces quatre valeurs s’appliquent à l’ensemble du site.

- **Titre** donne un nom au site. Selon le [thème](/fr/reference/glossary/#theme), vous le retrouverez dans le bandeau, dans l’onglet du navigateur ou aux deux endroits. Pour renommer une seule entrée, utilisez [name.webt](/fr/features/names-and-descriptions/#changer-le-titre).
- **Auteur** indique qui signe le site. Le thème peut reprendre ce nom au bas des pages.
- **Langue du site** décrit la langue du contenu, par exemple `fr` ou `fr-CA`. Vos textes restent tels quels. Pour changer la langue des menus de webette, choisissez **Réglages → Langue**.
- **Adresse du site** peut rester vide pendant vos essais. Au moment de publier, indiquez [l’adresse publique complète](/fr/features/sitemap-and-server-settings/#adresse-publique).

## Aperçu

Dans **Aperçu**, choisissez un port de 1 à 65 535 ou `0` pour en trouver un libre automatiquement.

**Voir les brouillons dans l’aperçu** règle la présence des [pages en préparation](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon) pendant **Test**. **Générer** les exclut toujours.

## Mise en page

- **Modèles** sélectionne les layouts des entrées et des collections. Une [règle de template plus précise](/fr/reference/template-context/#choix-du-layout) peut encore s’appliquer.
- **Génération** active les index automatiques, l’indentation du HTML, le masquage de la liste des médias et les [fichiers pour Apache et Nginx](/fr/features/sitemap-and-server-settings/#fichiers-pour-le-serveur).
- **Markdown** choisit comment lire les `.txt` et décaler les niveaux de titre, de −5 à 5. Avec `1`, `#` donne un titre de niveau 2.
- **Images** règle le format, la qualité de 1 à 100 et la conversion de la version par défaut. [Voir les réglages des médias](/fr/reference/media-settings/#images).

**Masquer la liste des médias** place une page dans les dossiers de médias. Sur un serveur qui affiche `index.html`, une visite à `/assets/images/` montre cette page à la place de la liste des photos. Toute personne qui connaît l’adresse d’une photo peut toujours l’ouvrir.

## Où sont enregistrés mes choix ?

L’application écrit vos choix dans `webette.settings.json`, à côté de `webette.config.ts`. Un changement de titre et de port donne par exemple ce fichier.

```json
{
  "site": { "title": "Mes semis" },
  "serve": { "port": 0 }
}
```

Ces valeurs ont priorité sur les fichiers de configuration du site et de l’outil pour les mêmes champs. Une [option de la CLI](/fr/reference/command-line/#lancer-un-apercu) reste prioritaire pour la durée de la commande.

**Pour changer d’ordinateur**, emportez `webette.settings.json` avec vos sources. Vous retrouverez « Mes semis » et le port automatique.

**Pour distribuer une cartouche**, choisissez ce qui doit rester. Si le nouveau site doit s’appeler « Mes semis », mettez cette valeur dans `site.title` de `webette.config.ts` et dans `title` du [manifeste](/fr/developers/cartridge/#decrire-la-cartouche). Retirez ensuite `webette.settings.json` de la copie à partager. La personne qui l’ouvrira pourra choisir son propre port.

## Revenir en arrière

**Annuler la modification** rétablit tout le fichier `webette.settings.json` tel qu’il était juste avant le dernier enregistrement. Par exemple, enregistrez un nouveau titre, puis un nouveau port. Une annulation restaure l’ancien port et garde le nouveau titre.

Il existe une seule sauvegarde, `.webette/settings.previous.json`. Une seconde annulation rétablit donc le nouveau port.

**Par défaut** retire seulement vos choix pour la rubrique ouverte. Les deux actions laissent `webette.config.ts` intact.
