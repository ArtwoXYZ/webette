# Tester un brouillon et générer le site

**Test** vous permet de relire une [entrée](/fr/reference/glossary/#entree) en brouillon. **Générer** l’écarte du site destiné aux visiteurs. Avec **Publier**, vous pouvez préparer une copie pour votre hébergeur.

## Tester un brouillon

1. Rouvrez [la collection avec ses deux entrées](/fr/cookbook/write-a-first-post/#creer-une-deuxieme-entree). Lancez **Test**, puis cliquez sur **Dossier**.
2. Dans `Ma collection/02 Mon autre entrée`, créez un fichier vide nommé `draft.webt`. Sa présence marque toute l’entrée comme brouillon, quel que soit le nombre de blocs.
3. Dans **Site web → Ma collection**, ouvrez **Mon autre entrée**. Par défaut, l’aperçu affiche les deux entrées. S’il en manque une, vérifiez que [l’aperçu inclut les brouillons](/fr/reference/site-settings/#apercu).

> [!WARNING]
> Avec `draft.webt.txt`, l’entrée reste publiable. [Vérifiez le nom complet](/fr/concept/everything-is-a-folder/#enregistrer-le-bon-fichier) et retirez le `.txt` final pour obtenir `draft.webt`.

## Vérifier les fichiers générés

Cliquez sur **Stop**, puis sur **Générer**. Une fois le site prêt, choisissez **Ouvrir le dossier**.

Dans `_public/ma-collection`, vous devez trouver `mon-entree`. Le dossier `mon-autre-entree` doit être absent.

Si vous le voyez encore, vérifiez que `draft.webt` se trouve bien à côté de `01 Texte.md` dans le dossier de l’entrée.

Quand l’entrée est prête, retirez `draft.webt` de son dossier. Cliquez à nouveau sur **Générer**.

Le second dossier apparaît et contient `index.html`, la page que lira le navigateur. Vous n’avez encore rien envoyé sur Internet.

## Quel dossier garder ?

| Dossier | Ce que vous en faites |
| --- | --- |
| `mon-site` | Conservez-le et sauvegardez-le. Modifiez les textes et les images ici. |
| `mon-site/_public` | Regardez le résultat de **Test** ou **Générer**. webette peut le remplacer entièrement. |
| La copie préparée par **Publier** | Envoyez-en le contenu à votre hébergeur. Vous pouvez la recréer depuis vos originaux. |

Un nouveau test peut remettre les brouillons dans `_public`. Ce dossier contient aussi des données de travail. Utilisez [la copie destinée à votre hébergeur](/fr/cookbook/publish-a-folder/#preparer-une-copie) pour la mise en ligne.
