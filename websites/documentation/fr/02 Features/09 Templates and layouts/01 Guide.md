# Modifier un thème

Dans [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), toutes les pages ont le même bandeau. Seules les pages d’article ont un lien de retour vers **Articles**. Cette différence donne un indice sur le fichier à modifier.

## Trouver le bon template

Ouvrez `_templates`. Un **template** est un fichier `.hbs` que webette remplit avec les données du site. L’ensemble de ces fichiers, du CSS et des autres ressources forme le thème.

```text
_templates/
├── wrapper/wrapper.hbs
├── layout/
│   ├── index.hbs
│   ├── post.hbs
│   ├── not-found.hbs
│   └── access-forbidden.hbs
├── partial/blocks.hbs
└── assets/style.css
```

| Je veux changer… | Fichier de ce thème |
| --- | --- |
| Le bandeau de toutes les pages | `wrapper/wrapper.hbs`, le **wrapper** commun |
| La liste des articles ou l’accueil | `layout/index.hbs`, le **layout** des index |
| Le titre et le lien de retour des articles | `layout/post.hbs`, aussi utilisé pour les pages à la racine |
| Le lecteur audio partout où il apparaît | `partial/blocks.hbs`, un **partial** réutilisé par les deux layouts |
| La couleur des liens | `assets/style.css`, la feuille de style |

## Changer les titres des articles

Dans `_templates/layout/post.hbs`, remplacez `<h1>{{displayName entry}}</h1>` par cette ligne.

```hbs
<h1>{{#if collection}}Article · {{/if}}{{displayName entry}}</h1>
```

Ouvrez **Mon article** dans **Test → Site web**. Le titre devient **Article · Mon article**. Le préfixe s’applique aux pages de collection. Si vous avez ajouté [Ma page](/fr/concept/everything-is-a-folder/#creer-ma-page) à la racine, son titre est inchangé. Le texte entre les accolades est du Handlebars, le langage des templates.

## Changer la couleur des liens

Dans `_templates/assets/style.css`, remplacez `--accent: #ad3926;` par `--accent: #275b92;`. Enregistrez et vérifiez le lien **Articles** sur l’accueil. Les autres liens qui emploient cette couleur ont changé en même temps.

Pour utiliser un autre fichier déjà présent, ouvrez [Réglages → Réglages du site → Modèles](/fr/reference/site-settings/#mise-en-page). Pour aller plus loin, [donnez son propre layout à l’accueil](/fr/cookbook/change-the-home-page/#creer-un-layout) ou [créez votre thème](/fr/developers/templates/#creer-un-partial).
