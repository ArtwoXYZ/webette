# Réglages du site

Dans la [console webette](/fr/reference/glossary/#console), ouvrez le dossier de votre site et choisissez **Réglages → Réglages du site**. Après une modification, cliquez sur **Enregistrer** et relancez **Test** pour voir le résultat dans votre navigateur.

## Titre et adresse

Dans **Informations du site**, ces réglages s’appliquent à tout le site.

- **Titre** donne un nom au site. Selon le [thème](/fr/reference/glossary/#theme), vous le retrouverez dans le bandeau, dans l’onglet du navigateur ou aux deux endroits. Pour renommer une seule entrée, utilisez [name.webt](/fr/features/names-and-descriptions/#changer-le-titre).
- **Auteur** indique qui signe le site. Le thème peut reprendre ce nom au bas des pages.
- **Langue du site** décrit la langue du contenu, par exemple `fr` ou `fr-CA`. Vos textes restent tels quels. Pour changer la langue des menus de webette, choisissez **Réglages → Langue**.
- **Adresse du site** peut rester vide pendant vos essais. Au moment de publier, indiquez [l’adresse publique complète](/fr/features/sitemap-and-server-settings/#adresse-publique).

## Recherche et filtres

Dans la cartouche **Portfolio**, vous pouvez retrouver un projet en tapant le nom d’une de ses photos. Le thème trouve le nom de la photo et l’adresse du projet dans un fichier que webette prépare pour lui, `webette.json`.

Pour ajouter ce fichier à votre site, cochez **Partager les données du site pour la recherche et les filtres** dans **Informations du site**. Votre thème doit prévoir le champ de recherche ou les filtres. Les cartouches **Guide** et **Portfolio** sont déjà configurées pour s’en servir.

**Une fois le site en ligne, tout le monde peut lire ce fichier.** Il contient les titres, résumés, adresses, tags et dates des entrées répertoriées, les noms des médias et les [passages que le thème a choisis](/fr/reference/model-and-history/#le-modele-public). Les brouillons et les [entrées non listées](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) en sont exclus.

Pour vérifier ce que vous partagez, cliquez sur **Générer**, puis sur **Ouvrir le dossier**. Ouvrez `webette.json` dans un éditeur de texte.

Pour arrêter le partage, décochez la case, enregistrez, générez le site et publiez-le à nouveau. Si vous transférez vos fichiers à la main, pensez à retirer aussi l’ancien `webette.json` chez votre hébergeur.

## Aperçu

Dans **Aperçu**, le port est le numéro à la fin de l’adresse locale, par exemple `4174` dans `http://localhost:4174`. Laissez webette choisir un port libre en indiquant `0`, ou choisissez un numéro de 1 à 65 535.

Activez **Voir les brouillons dans l’aperçu** pour relire les [entrées en brouillon](/fr/features/draft-ignore-and-unlisted/#garder-un-brouillon) pendant **Test**. **Générer** laisse toujours les brouillons de côté.

## Mise en page

- Dans **Modèles**, choisissez les [layouts](/fr/reference/glossary/#layout) des pages d’entrées et des index de collections. Une [règle de template plus précise](/fr/reference/template-context/#choix-du-layout) peut encore s’appliquer.
- **Génération** active les index automatiques, l’indentation du HTML, le masquage de la liste des médias et les [fichiers pour Apache et Nginx](/fr/features/sitemap-and-server-settings/#fichiers-pour-le-serveur).
- **Markdown** choisit comment lire les `.txt` et décaler les niveaux de titre, de −5 à 5. Avec `1`, `#` donne un titre de niveau 2.
- **Images** règle le format, la qualité de 1 à 100 et la conversion de la version par défaut. [Voir les réglages des médias](/fr/reference/media-settings/#images).

**Masquer la liste des médias** place une page dans les dossiers de médias. Sur un serveur qui affiche `index.html`, une visite à `/assets/images/` montre cette page à la place de la liste des photos. Toute personne qui connaît l’adresse d’une photo peut toujours l’ouvrir.

## Où sont enregistrés mes choix ?

L’application enregistre uniquement vos modifications dans `webette.settings.json`, à côté de `webette.config.ts`. Si vous donnez au site le titre **Mon premier site** et choisissez un port automatique, vous y trouverez ces deux réglages.

```json
{
  "site": { "title": "Mon premier site" },
  "serve": { "port": 0 }
}
```

Pour les réglages que vous avez modifiés, webette utilise ces valeurs en priorité. Une [option de la CLI](/fr/reference/command-line/#lancer-un-apercu) reste prioritaire pour la durée de la commande.

**Pour changer d’ordinateur**, copiez tout le dossier du site, y compris `webette.settings.json`. Vous retrouverez « Mon premier site » et le port automatique.

**Pour distribuer une cartouche**, choisissez ce qui doit rester. Si le nouveau site doit s’appeler « Mon premier site », mettez cette valeur dans `site.title` de `webette.config.ts` et dans `title` du [manifeste](/fr/developers/cartridge/#decrire-la-cartouche). Retirez ensuite `webette.settings.json` de la copie à partager. La personne qui l’ouvrira pourra choisir son propre port.

## Revenir en arrière

**Annuler la modification** rétablit tout le fichier `webette.settings.json` tel qu’il était juste avant le dernier enregistrement. Par exemple, enregistrez un nouveau titre, puis un nouveau port. Une annulation restaure l’ancien port et garde le nouveau titre.

Il existe une seule sauvegarde, `.webette/settings.previous.json`. Une seconde annulation rétablit donc le nouveau port.

**Par défaut** retire seulement vos choix pour la rubrique ouverte. Les deux actions laissent `webette.config.ts` intact.
