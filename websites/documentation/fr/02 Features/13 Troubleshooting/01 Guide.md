# Dépanner un site

Si l’application webette signale plusieurs erreurs, ouvrez [Réglages → Journal](/fr/reference/logging/#lire-la-derniere-operation). Repérez le dernier test ou la dernière génération et commencez par la première erreur qui y figure.

## La page ne change pas

1. Si le bouton en bas à gauche indique **Test**, cliquez dessus. Lorsqu’il indique **Stop**, l’aperçu est en marche.
2. Cliquez sur **Site web** pour ouvrir cet [aperçu](/fr/reference/glossary/#apercu). L’adresse a pu changer depuis votre dernière visite.
3. Cliquez sur **Dossier** dans la console. Modifiez une phrase dans le fichier d’origine et enregistrez-le. Pour l’accueil de **Mon site**, c’est `index/01 Accueil.md`.
4. Si l’ancienne phrase reste visible, [vérifiez la première erreur du journal](/fr/reference/logging/#lire-la-derniere-operation). webette garde le dernier aperçu réussi pendant que vous corrigez le fichier.

## Le port est occupé

Si l’application affiche « Le port 4173 est occupé », cliquez sur **Utiliser un port libre**, puis sur **Site web**. Le prochain test reprendra votre réglage habituel.

Pour laisser webette choisir à chaque fois, réglez [le port sur 0](/fr/reference/site-settings/#apercu).

## Une page est en ligne alors que je la croyais en brouillon

Ouvrez le dossier de l’entrée. Le fichier doit s’appeler exactement `draft.webt`, à côté des blocs. Si vous avez placé ce fichier dans la collection, ses entrées restent publiques. Le marqueur `unlisted.webt` [retire le lien des listes](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) et laisse la page accessible.

Cliquez sur **Générer** et vérifiez que le dossier de l’entrée a disparu de `_public`. Si la page était déjà en ligne, [publiez le site à nouveau](/fr/cookbook/publish-a-folder/#verifier-la-mise-en-ligne) et vérifiez son ancienne adresse. Lors d’un transfert manuel, il faut parfois supprimer l’ancien dossier chez l’hébergeur.

## La page manque dans le menu

Dans **Mon site**, le menu de l’accueil propose les collections et les entrées hors collection, comme **Contact**. Pour trouver **Mon entrée**, cliquez d’abord sur **Ma collection**.

Si le lien manque aussi dans la liste des entrées, ouvrez le dossier de l’entrée. Il doit contenir au moins un bloc, par exemple un texte ou une image.

- `draft.webt` dans l’entrée la retire de la version à publier. Un seul fichier dans la collection ne met pas ses entrées en brouillon.
- `unlisted.webt` dans l’entrée **ou dans une collection qui la contient** retire le lien des listes. La page reste accessible à son adresse.

[Comparer les trois fichiers de visibilité](/fr/features/draft-ignore-and-unlisted/#choisir-un-fichier).

Si l’entrée doit figurer dans le menu et qu’aucun de ces fichiers ne l’écarte, regardez si le thème utilise un [plan de navigation](/fr/reference/navigation-plans/#liste-manuelle). Vérifiez que l’entrée y figure.

## Plusieurs entrées se retrouvent sur la même page

Ouvrez le dossier de la collection. Si vous y avez mis un fichier de texte ou une image à côté des dossiers des entrées, webette considère la collection entière comme une seule entrée.

Pour ajouter un texte au-dessus de la liste, créez un sous-dossier `index` dans la collection. Placez le texte à l’intérieur, comme dans [l’exemple de présentation d’une collection](/fr/features/navigation-and-indexes/#presenter-une-collection).

## Un template est introuvable

Ouvrez le dossier qui contient `webette.config.ts`. Comparez les noms des fichiers avec ceux de la configuration, y compris les majuscules et les extensions.

Pour `root: "_templates"` et `layout: "layout/entry.hbs"`, le chemin complet est `_templates/layout/entry.hbs`. [Comparez les cinq chemins](/fr/developers/first-site/#indiquer-ou-trouver-les-templates).

Si le fichier existe, examinez aussi les [réglages de mise en page de l’application webette](/fr/reference/site-settings/#mise-en-page). Ils peuvent remplacer un chemin de la configuration.

## Le plugin ne fait rien

Commencez par le journal de **Générer**. Cherchez le nom du plugin et son premier message d’erreur. Si vous utilisez une cartouche, vous pouvez transmettre ce message à son auteur.

Cliquez sur **Générer**, puis ouvrez le [modèle local](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index) pour vérifier ce que le plugin a ajouté.

1. Vérifiez le chemin dans `plugins`. Dans `.webette/build/model/site.json`, cherchez l’identifiant du plugin (`pluginId`) dans la liste `plugins`.
2. S’il manque, [vérifiez le README et le module](/fr/reference/write-a-plugin/#charger-un-plugin). L’application peut accepter le ZIP alors que le moteur ignore un plugin dont le README est incomplet.
3. S’il est présent, vérifiez [quand son hook est appelé](/fr/reference/write-a-plugin/#ordre-des-hooks). En particulier, `onBuilt` ne se lance pas avec **Test**.

## Une cartouche est refusée

Prenez le ZIP d’origine, sans le décompresser ni le recompresser dans un dossier supplémentaire. Si c’est votre propre ZIP, [contrôlez le format et les limites](/fr/reference/cartridge-format/#zip-refuse).

## Mes changements manquent sur le site en ligne

**Test** montre vos dernières modifications. **Publier** envoie les fichiers de la dernière génération. Si vous avez changé un texte depuis, cliquez sur **Stop** pour quitter l’aperçu, puis sur **Générer** et [publiez le site à nouveau](/fr/cookbook/publish-a-folder/).

Si webette vous demande de générer le site alors que vous l’avez déjà fait, vérifiez que vous avez ouvert le bon site. Un fichier ajouté, modifié ou retiré directement dans `_public` peut aussi bloquer l’envoi. Reportez vos corrections dans les blocs d’origine et relancez la génération.

## Le site publié a perdu ses styles

Dans le HTML de la page, repérez la balise `<link rel="stylesheet">`. Ouvrez l’adresse de son attribut `href` sur le site publié. Par exemple, pour `href="/assets/style.css"`, essayez `https://example.org/assets/style.css` en remplaçant le domaine par le vôtre.

Si le serveur répond 404, vérifiez que `assets` se trouve à côté de `index.html` et que le site est à la racine du domaine. [Vérifiez le contenu envoyé](/fr/cookbook/publish-a-folder/#envoyer-les-fichiers-a-un-hebergeur).

Toujours bloqué ? [Préparez un exemple minimal pour signaler le problème](/fr/reference/logging/#signaler-un-probleme).
