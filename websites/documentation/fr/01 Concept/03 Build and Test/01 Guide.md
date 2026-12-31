# Tester un brouillon et générer le site

Les trois boutons **Test**, **Générer** et **Publier** partent du même dossier. On peut voir la différence avec [l’article sur les semis](/fr/cookbook/write-a-first-post/#creer-un-deuxieme-article).

## Tester un brouillon

1. Si l’aperçu est arrêté, lancez **Test**. Cliquez sur **Dossier**.
2. Dans `Articles/02 Mon autre article`, [créez un fichier vide](/fr/concept/everything-is-a-folder/#enregistrer-le-bon-fichier) nommé exactement `draft.webt`. Sa présence indique que toute la page est en brouillon.
3. Dans **Site web → Articles**, ouvrez **Mon autre article**. Par défaut, l’aperçu permet encore de lire les deux articles.

L’article a disparu ? Vérifiez si [l’aperçu inclut les brouillons](/fr/reference/site-settings/#apercu). Vous pouvez aussi désactiver ce réglage pour relire le site tel qu’un visiteur le verra.

## Vérifier les fichiers générés

Cliquez sur **Stop**, puis sur **Générer**. Une fois le site prêt, choisissez **Ouvrir le dossier**. Dans `_public/articles`, vous devez trouver `mon-article`. Le dossier `mon-autre-article` a été écarté de cette version.

Retirez `draft.webt` du dossier d’origine quand vous voulez inclure la page. Cliquez à nouveau sur **Générer**. Le second dossier apparaît et contient `index.html`, la page que lira le navigateur. Vous n’avez encore rien envoyé sur Internet.

## Quel dossier garder ?

| Dossier | Ce que vous en faites |
| --- | --- |
| `mon-site` | Conservez-le et sauvegardez-le. Modifiez les textes et les images ici. |
| `mon-site/_public` | Regardez le résultat de **Test** ou **Générer**. webette peut le remplacer entièrement. |
| La copie préparée par **Publier** | Envoyez-en le contenu à votre hébergeur. Vous pouvez la recréer depuis vos originaux. |

Un nouveau test peut remettre les brouillons dans `_public`. Ce dossier contient aussi des données de travail. Utilisez [la copie destinée à votre hébergeur](/fr/cookbook/publish-a-folder/#preparer-une-copie) pour la mise en ligne.
