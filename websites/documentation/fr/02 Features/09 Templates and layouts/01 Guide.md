# Modifier un thème

Le [thème](/fr/reference/glossary/#theme) détermine comment vos pages s’affichent. Ouvrez **Mon entrée**, puis cliquez sur **Ma collection** pour revenir à la liste. Le bandeau de **Mon site** reste en haut des deux pages. Le titre et le contenu changent.

## Trouver le bon template

Pour modifier le bandeau, vous n’aurez qu’un seul fichier à ouvrir. C’est un [template](/fr/reference/glossary/#template), un fichier `.hbs` que webette remplit avec les données du site.

Dans **Mon site**, ouvrez le dossier `_templates`. Vous y trouverez les fichiers du tableau. Si vous travaillez sur un autre site, regardez dans [webette.config.ts](/fr/reference/site-configuration/#templates-et-assets) quel dossier est indiqué dans `templates.root`.

| Je veux changer… | Fichier de ce thème |
| --- | --- |
| Le bandeau de toutes les pages | `wrapper/wrapper.hbs`, le [wrapper](/fr/reference/glossary/#wrapper) commun |
| La liste des entrées ou l’accueil | `layout/index.hbs`, le [layout](/fr/reference/glossary/#layout) des index |
| Le titre et le lien de retour d’une entrée | `layout/entry.hbs`, aussi utilisé pour les entrées hors collection |
| Le lecteur audio partout où il apparaît | `partial/blocks.hbs`, un [partial](/fr/reference/glossary/#partial) réutilisé par les deux layouts |
| La couleur des liens | `assets/style.css`, la feuille de style |

## Titre et description

Avec le thème de **Mon site**, la description d’une entrée apparaît dans la liste de la collection. Pour la retrouver aussi sous le titre de la page, [donnez un titre et une description à l’entrée](/fr/features/names-and-descriptions/), puis remplacez la ligne `<h1>{{displayName entry}}</h1>` dans `_templates/layout/entry.hbs` par cet extrait.

```hbs
<h1>{{displayName entry}}</h1>
{{#if entry.description}}
  <p>{{entry.description}}</p>
{{/if}}
```

Vous devriez maintenant lire **Mettre du texte en gras**, puis « Deux astérisques de chaque côté du texte à mettre en gras. »

Le [helper](/fr/reference/glossary/#helper) `displayName` utilise le titre de `name.webt` (`entry.displayName`) quand il existe. Sinon, il reprend le nom du dossier sans numéro (`entry.name`). La condition `{{#if entry.description}}` évite d’ajouter un paragraphe vide aux entrées sans résumé. Pour le titre d’une collection, utilisez `{{displayName collection}}`.

## Ajouter la collection au titre de l’entrée

Vous pouvez aussi faire précéder le titre de l’entrée du nom de sa collection. Pour limiter cet ajout aux entrées d’une collection, utilisez la [condition Handlebars](/fr/reference/handlebars/#choisir-entre-deux-cas) `{{#if collection}}`. Elle se termine à `{{/if}}`.

Dans `_templates/layout/entry.hbs`, remplacez le titre par cet extrait.

```hbs
<h1>
  {{#if collection}}{{displayName collection}} · {{/if}}
  {{displayName entry}}
</h1>
```

Avec le titre que vous venez de choisir, vous lirez **Ma collection · Mettre du texte en gras**. Sans `name.webt`, vous lirez **Ma collection · Mon entrée**.

Pour une entrée hors collection, `collection` est absent. Le titre se limite au nom de l’entrée.

## Changer la couleur des liens

Dans `_templates/assets/style.css`, remplacez `--accent: #ad3926;` par `--accent: #275b92;`.

Enregistrez et vérifiez le lien **Ma collection** sur l’accueil. Les autres liens qui emploient cette couleur ont changé en même temps.

## Réagir à un clic dans le navigateur

Quand votre lecteur ouvre la page, webette a déjà généré le fichier HTML. Pour lui proposer un bouton qui agrandit le texte, ajoutez un script à la page.

Dans le [wrapper](/fr/reference/template-context/#wrapper), juste avant `<main>`, ajoutez ces deux lignes.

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

Cliquez sur **Grands caractères**. Les paragraphes héritent de la nouvelle taille du `body`. Dans le thème du cours, les titres dont la taille est fixée en `rem` restent identiques. Un second clic rétablit la taille initiale.

Ce choix dure le temps de la page. En suivant un lien vers une autre page, vous retrouvez la taille d’origine. Si le script manque, le bouton reste caché.

> [!NOTE]
> Vous pouvez inclure `reading.js` dans une [cartouche sans plugin](/fr/reference/cartridge-format/#partager-un-site-sans-plugin). Laissez-le dans le dossier `assets` du thème. Le script s’exécute dans le navigateur des visiteurs.
