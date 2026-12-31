# Modifier un thème

Dans [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), ouvrez **Ma collection**, puis **Mon entrée**. Le bandeau reste en place. Un lien de retour apparaît au-dessus du titre de l’entrée. Ces deux éléments viennent de templates différents.

## Trouver le bon template

Ouvrez `_templates`. Un [template](/fr/reference/glossary/#template) est un fichier `.hbs` que webette remplit avec les données du site. L’ensemble de ces fichiers, du CSS et des autres ressources forme le [thème](/fr/reference/glossary/#theme).

```text
_templates/
├── wrapper/wrapper.hbs
├── layout/
│   ├── index.hbs
│   ├── entry.hbs
│   ├── not-found.hbs
│   └── access-forbidden.hbs
├── partial/blocks.hbs
└── assets/style.css
```

| Je veux changer… | Fichier de ce thème |
| --- | --- |
| Le bandeau de toutes les pages | `wrapper/wrapper.hbs`, le [wrapper](/fr/reference/glossary/#wrapper) commun |
| La liste des entrées ou l’accueil | `layout/index.hbs`, le [layout](/fr/reference/glossary/#layout) des index |
| Le titre et le lien de retour d’une entrée | `layout/entry.hbs`, aussi utilisé pour les entrées hors collection |
| Le lecteur audio partout où il apparaît | `partial/blocks.hbs`, un [partial](/fr/reference/glossary/#partial) réutilisé par les deux layouts |
| La couleur des liens | `assets/style.css`, la feuille de style |

## Ajouter la collection au titre de l’entrée

Le titre d’une entrée doit commencer par le nom de sa collection quand elle en a une. C’est le rôle de la [condition Handlebars](/fr/reference/handlebars/#choisir-entre-deux-cas) `{{#if collection}}`. Elle se termine à `{{/if}}`.

Dans `_templates/layout/entry.hbs`, remplacez `<h1>{{displayName entry}}</h1>` par cet extrait.

```hbs
<h1>
  {{#if collection}}{{displayName collection}} · {{/if}}
  {{displayName entry}}
</h1>
```

Dans **Test → Site web**, ouvrez **Mon entrée**. Le titre devient **Ma collection · Mon entrée**.

Ouvrez aussi [Ma page](/fr/concept/everything-is-a-folder/#creer-ma-page) si vous l’avez créée. Cette entrée se trouve hors collection, son titre reste donc **Ma page**.

## Changer la couleur des liens

Dans `_templates/assets/style.css`, remplacez `--accent: #ad3926;` par `--accent: #275b92;`.

Enregistrez et vérifiez le lien **Ma collection** sur l’accueil. Les autres liens qui emploient cette couleur ont changé en même temps.

Pour utiliser un autre fichier déjà présent, ouvrez [Réglages → Réglages du site → Modèles](/fr/reference/site-settings/#mise-en-page). Pour aller plus loin, [donnez son propre layout à l’accueil](/fr/cookbook/change-the-home-page/#creer-un-layout) ou [créez votre thème](/fr/developers/templates/#creer-un-partial).
