# Modifier un thème

Dans [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), ouvrez **Ma collection**, puis **Mon entrée**. Le bandeau reste en place. Un lien de retour apparaît au-dessus du titre de l’entrée. Ces deux éléments viennent de templates différents.

## Trouver le bon template

Ouvrez `_templates`. Un **template** est un fichier `.hbs` que webette remplit avec les données du site. L’ensemble de ces fichiers, du CSS et des autres ressources forme le thème.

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
| Le bandeau de toutes les pages | `wrapper/wrapper.hbs`, le **wrapper** commun |
| La liste des entrées ou l’accueil | `layout/index.hbs`, le **layout** des index |
| Le titre et le lien de retour d’une entrée | `layout/entry.hbs`, aussi utilisé pour les entrées hors collection |
| Le lecteur audio partout où il apparaît | `partial/blocks.hbs`, un **partial** réutilisé par les deux layouts |
| La couleur des liens | `assets/style.css`, la feuille de style |

## Ajouter la collection au titre de l’entrée

Dans `_templates/layout/entry.hbs`, remplacez `<h1>{{displayName entry}}</h1>` par cette ligne.

```hbs
<h1>{{#if collection}}{{displayName collection}} · {{/if}}{{displayName entry}}</h1>
```

Dans **Test → Site web**, ouvrez **Mon entrée**. Le titre devient **Ma collection · Mon entrée**. La condition `{{#if collection}}` ajoute le nom de la collection uniquement si l’entrée en a une. Le titre de [Ma page](/fr/concept/everything-is-a-folder/#creer-ma-page) reste donc inchangé. Le code entre accolades est du Handlebars, le langage des templates.

## Changer la couleur des liens

Dans `_templates/assets/style.css`, remplacez `--accent: #ad3926;` par `--accent: #275b92;`. Enregistrez et vérifiez le lien **Ma collection** sur l’accueil. Les autres liens qui emploient cette couleur ont changé en même temps.

Pour utiliser un autre fichier déjà présent, ouvrez [Réglages → Réglages du site → Modèles](/fr/reference/site-settings/#mise-en-page). Pour aller plus loin, [donnez son propre layout à l’accueil](/fr/cookbook/change-the-home-page/#creer-un-layout) ou [créez votre thème](/fr/developers/templates/#creer-un-partial).
