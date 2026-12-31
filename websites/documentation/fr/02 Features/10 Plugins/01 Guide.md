# Ajouter un plugin

Un **[plugin](/fr/reference/glossary/#plugin)** est un module JavaScript que webette appelle pendant le [build](/fr/reference/glossary/#build). Par exemple, il peut fixer la date d’une entrée avant de classer les entrées ou écrire un flux RSS.

Il s’exécute sur votre ordinateur et peut accéder à vos fichiers. Lisez son code et son README avant de l’activer.

Une [cartouche complète](/fr/concept/learn-more/#choisir-une-cartouche) contient déjà ses plugins. Si vous ouvrez un site existant, installez seulement ce qu’il vous faut.

## Installer un plugin

Pour donner une date de publication à **Mon entrée**, partez de [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel). Arrêtez **Test** et faites une copie du dossier du site.

1. Téléchargez le [ZIP du plugin de dates](https://hub.webette.org/assets/downloads/plugin-entry-dates.zip). Décompressez l’archive.
2. À côté de `webette.config.ts`, créez `_plugins` s’il manque. Glissez-y le dossier `entry-dates`. Vérifiez le chemin exact du fichier `.js`.
3. Ouvrez `README.md` et `entry-dates.js`. Si vous faites confiance au plugin, activez-le dans la [configuration du site](/fr/reference/glossary/#configuration-du-site).

```text
mon-site/
├── webette.config.ts
└── _plugins/
    └── entry-dates/
        ├── README.md
        ├── entry-dates.js
        ├── LICENSE.txt
        └── NOTICE.txt
```

Ajoutez ce champ juste après `export default {` dans `webette.config.ts`. Conservez les autres champs.

Si `plugins` est déjà un tableau, ajoutez le chemin à ce tableau. Si `plugins` vaut `{ dir: "_plugins" }`, tous les plugins du dossier sont déjà détectés. [Comprendre l’ordre de chargement](/fr/reference/write-a-plugin/#charger-un-plugin).

```ts
plugins: ["_plugins/entry-dates/entry-dates.js"],
```

## Vérifier et retirer le plugin

[Fixez la date de l’entrée](/fr/features/tags-and-dates/#fixer-une-date). Cliquez sur **Générer**.

Relisez **Réglages → Journal** puis vérifiez `createdAt` dans `_public/_model/entries/ma-collection/mon-entree.json`. Un thème peut omettre la date même si le plugin l’a bien changée.

En cas d’erreur, [vérifiez les fichiers du plugin](/fr/features/troubleshooting/#le-plugin-ne-fait-rien). Pour le désactiver, retirez son chemin du tableau. Si le site découvre tout le dossier, déplacez le plugin hors de `_plugins`. Relancez le build.

## Plugins du catalogue

| Besoin | Plugin et résultat |
| --- | --- |
| Reprendre la date d’un ancien billet | [Dates des pages](https://hub.webette.org/fr/plugins/entry-dates/) lit `created.webt` et `updated.webt`. |
| Accorder le fond à la photo du projet | [Couleur de l’image](https://hub.webette.org/fr/plugins/image-color/) fournit au template la couleur moyenne de la première image. |
| Permettre l’abonnement aux entrées | [RSS](https://hub.webette.org/fr/plugins/rss/) produit [`feed.xml`](/fr/cookbook/offer-an-rss-feed/#verifier-le-flux). |
| Créer une affiche de vidéo | [Vidéo](https://hub.webette.org/fr/plugins/video/) utilise FFmpeg et ffprobe pour extraire une image et, en option, créer une version MP4. |
| Préparer des publications sur AT Protocol | [Standard.site](https://hub.webette.org/fr/plugins/standard-site/) prépare `.webette/plugins/standard-site.json`. |
| Demander l’archivage des pages | [Wayback Machine](https://hub.webette.org/fr/plugins/wayback/) prépare `.webette/plugins/wayback.json` à partir du sitemap. |

Par défaut, les deux derniers plugins préparent les données en local. Vérifiez les adresses et le contenu avant d’autoriser un envoi selon leur README. Gardez les identifiants hors du dossier du site.

## Réagir à un clic dans le navigateur

Pour agrandir le texte **après** l’ouverture de la page, le code doit partir avec le site. Dans le [wrapper du cours](/fr/reference/template-context/#wrapper), juste avant `<main>`, ajoutez ces deux lignes.

```hbs
<button hidden data-reading aria-pressed="false">Grands caractères</button>
<script src="{{asset 'reading.js'}}" defer></script>
```

Enregistrez ce script dans `_templates/assets/reading.js`.

```js
const button = document.querySelector("[data-reading]")
if (button) {
  button.hidden = false
  button.addEventListener("click", () => {
    const large = button.getAttribute("aria-pressed") !== "true"
    button.setAttribute("aria-pressed", String(large))
    document.body.style.fontSize = large ? "1.5rem" : ""
  })
}
```

Ouvrez une page et cliquez deux fois sur **Grands caractères**. Le texte grossit puis reprend sa taille sans nouveau build. Si le script manque, le bouton reste caché et le texte reste lisible.

Pour calculer une valeur **avant** que le navigateur reçoive le HTML, [écrivez votre premier plugin](/fr/developers/plugin/#choisir-un-hook).

Pour associer un plugin à un script du thème, [ajoutez une recherche par titre](/fr/cookbook/search-articles/#choisir-les-donnees-publiques).
