# Dépannage

[**Réglages → Journal**](/fr/reference/logging/) · Repérez la première erreur du dernier test ou de la dernière génération.

## La page ne change pas

- **Aperçu** — Cliquez sur **Test** puis **Site web** pour ouvrir l’adresse actuelle. Pendant le test, **Dossier** indique où modifier les fichiers sources.
- **Erreur de génération** — webette garde le dernier aperçu réussi. Corrigez la première erreur et enregistrez le fichier.

## Le port est occupé

**Utiliser un port libre → Site web** vaut pour ce test. Pour une sélection automatique à chaque démarrage, réglez [le port sur `0`](/fr/reference/site-settings/#apercu).

## Un brouillon est en ligne

1. Vérifiez que `draft.webt` se trouve dans l’entrée, à côté des blocs. Dans la collection, il reste sans effet.
2. Cliquez sur **Générer**. La page doit disparaître de `_public`.
3. Publiez à nouveau. En cas de transfert manuel, supprimez l’ancienne page chez l’hébergeur et vérifiez son adresse.

## La page manque dans le menu

| À vérifier | Effet |
| --- | --- |
| Dossier vide ou sans bloc | Aucune entrée |
| `draft.webt` | Entrée visible uniquement dans l’aperçu si les brouillons sont activés |
| `unlisted.webt` dans l’entrée | Page accessible par son adresse, absente des listes automatiques |
| `unlisted.webt` dans la collection | Index avec accès refusé. Les entrées restent accessibles par leur adresse |
| [`navigation.webt`](/fr/reference/navigation-plans/) | La liste manuelle et les filtres peuvent exclure le lien |

[Visibilité des entrées](/fr/features/draft-ignore-and-unlisted/)

## Plusieurs entrées sur une seule page

Un bloc placé à côté des dossiers d’entrées transforme toute la collection en une seule entrée. Déplacez le bloc de présentation dans [`index/`](/fr/features/navigation-and-indexes/) à l’intérieur de la collection.

## Un template est introuvable

Dans [`webette.config.ts`](/fr/reference/site-configuration/#templates-et-assets), lisez le chemin à partir de `templates.root`. Vérifiez le nom, les majuscules et l’extension `.hbs`. Les [réglages de la console](/fr/reference/site-settings/#mise-en-page) peuvent remplacer ce chemin.

## Le plugin ne fait rien

Après **Générer**, ouvrez `.webette/build/model/site.json`. Dans la liste `plugins`, cherchez un champ `id` qui correspond au `pluginId` du module.

- Identifiant absent — vérifiez [le chemin du module et son README](/fr/reference/write-a-plugin/#charger-un-plugin).
- Identifiant présent — vérifiez les [options](/fr/plugins/plugin-settings/) et le [hook](/fr/reference/write-a-plugin/#ordre-des-hooks). **Test** ne déclenche pas `onBuilt`.

## Une cartouche est refusée

Insérez le ZIP d’origine. Un dossier de plus autour des fichiers suffit à invalider la cartouche. [Format et limites du ZIP](/fr/reference/cartridge-format/)

## Publication refusée sans page d’accueil

**Publier** vérifie que `_public/index.html` existe. Dans **Réglages du site → Génération**, cochez [Générer les pages d’index](/fr/reference/site-settings/#generation), enregistrez puis cliquez sur **Générer**.

## Mes changements manquent sur le site en ligne

**Stop → Générer → Publier** · L’envoi utilise la dernière génération. Si webette la refuse, vérifiez le dossier du site et reportez toute correction faite dans `_public` dans les fichiers sources avant de relancer la génération.

## Le site publié a perdu ses styles

Ouvrez l’adresse du `href` de `<link rel="stylesheet">` dans votre navigateur. En cas de `404`, vérifiez le [chemin des assets](/fr/themes/theme-assets/) et [l’emplacement des fichiers sur le serveur](/fr/cookbook/publishing/#transfert-manuel).

[Signaler un problème](/fr/reference/logging/#signaler-un-probleme)
