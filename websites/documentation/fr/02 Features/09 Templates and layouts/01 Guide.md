# Modifier un thème

Ouvrez une entrée puis l’index de sa collection. Le bandeau du site est commun aux deux pages. Le titre et le contenu changent. Pour savoir où intervenir, commencez par repérer quelle partie du HTML vous voulez modifier.

## Trouver le bon template

Dans [webette.config.ts](/fr/reference/site-configuration/#templates-et-assets), `templates.root` situe les fichiers du thème. Les chemins ci-dessous sont ceux du [cours](/fr/developers/templates/). Un [template](/fr/reference/glossary/#template) est un fichier `.hbs` que webette remplit avec les données du site. L’ensemble de ces fichiers, du CSS et des autres ressources forme le [thème](/fr/reference/glossary/#theme).

| Je veux changer… | Fichier de ce thème |
| --- | --- |
| Le bandeau de toutes les pages | `wrapper/wrapper.hbs`, le [wrapper](/fr/reference/glossary/#wrapper) commun |
| La liste des entrées ou l’accueil | `layout/index.hbs`, le [layout](/fr/reference/glossary/#layout) des index |
| Le titre et le lien de retour d’une entrée | `layout/entry.hbs`, aussi utilisé pour les entrées hors collection |
| Le lecteur audio partout où il apparaît | `partial/blocks.hbs`, un [partial](/fr/reference/glossary/#partial) réutilisé par les deux layouts |
| La couleur des liens | `assets/style.css`, la feuille de style |

## Titre et description

Pour afficher le titre de [name.webt et le résumé de description.webt](/fr/features/names-and-descriptions/), remplacez le titre du layout d’entrée par cet extrait.

```hbs
<h1>{{displayName entry}}</h1>
{{#if entry.description}}
  <p>{{entry.description}}</p>
{{/if}}
```

Le helper prend d’abord `entry.displayName`, puis `entry.name` si l’auteur n’a pas donné de titre. La condition évite de produire un paragraphe vide. Sur un index de collection, utilisez `{{displayName collection}}` pour le titre.

## Ajouter la collection au titre de l’entrée

Vous pouvez aussi faire précéder le titre de l’entrée du nom de sa collection. Pour limiter cet ajout aux entrées d’une collection, utilisez la [condition Handlebars](/fr/reference/handlebars/#choisir-entre-deux-cas) `{{#if collection}}`. Elle se termine à `{{/if}}`.

Dans `_templates/layout/entry.hbs`, remplacez le titre par cet extrait.

```hbs
<h1>
  {{#if collection}}{{displayName collection}} · {{/if}}
  {{displayName entry}}
</h1>
```

Par exemple, une entrée nommée **Mon entrée** dans **Ma collection** aura pour titre **Ma collection · Mon entrée**.

Pour une entrée hors collection, `collection` est absent. Le titre se limite au nom de l’entrée.

## Changer la couleur des liens

Dans `_templates/assets/style.css`, remplacez `--accent: #ad3926;` par `--accent: #275b92;`.

Enregistrez et vérifiez le lien **Ma collection** sur l’accueil. Les autres liens qui emploient cette couleur ont changé en même temps.

## Réagir à un clic dans le navigateur

Le build se termine avant que le lecteur ne visite le site. Pour lui proposer un bouton qui agrandit le texte, chargez un script sur la page elle-même.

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
> `reading.js` s’exécute dans le navigateur. Vous pouvez publier le site avec ce script. Pour le partager en cartouche, il faut le format 2, qui exige aussi un plugin. Si votre site n’en utilise aucun, [partagez une archive ordinaire](/fr/reference/cartridge-format/#partager-un-site-sans-plugin).
