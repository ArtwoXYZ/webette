# Dépanner un site

Si l’application webette signale plusieurs erreurs, ouvrez [Réglages → Journal](/fr/reference/logging/#lire-la-derniere-operation). Repérez le dernier test ou la dernière génération et commencez par la première erreur qui y figure.

## La page ne change pas

1. Vérifiez que le bouton de l’application indique **Stop**. Sinon, lancez **Test**.
2. Cliquez sur **Site web** pour ouvrir l’adresse de cet [aperçu](/fr/reference/glossary/#apercu). Un vieux favori peut pointer vers un autre port.
3. Cliquez sur **Dossier** pendant le test. Ouvrez le fichier depuis cette fenêtre. Il doit se trouver dans le site, en dehors de `_public`. Enregistrez une phrase facile à reconnaître.
4. Si l’ancienne version reste visible, [vérifiez la première erreur du journal](/fr/reference/logging/#lire-la-derniere-operation). webette garde le dernier aperçu réussi pendant que vous corrigez le fichier.

## Le port est occupé

Si l’application affiche « Le port 4173 est occupé », cliquez sur **Utiliser un port libre**, puis sur **Site web**. Le prochain test reprendra votre réglage habituel.

Pour laisser webette choisir à chaque fois, réglez [le port sur 0](/fr/reference/site-settings/#apercu).

## Une page est en ligne alors que je la croyais en brouillon

Ouvrez le dossier de l’entrée. Le fichier doit s’appeler exactement `draft.webt`, à côté des blocs. Si vous avez placé ce fichier dans la collection, ses entrées restent publiques. Le marqueur `unlisted.webt` [retire le lien des listes](/fr/features/draft-ignore-and-unlisted/#partager-une-page-par-son-adresse) et laisse la page accessible.

Préparez une nouvelle copie et vérifiez que le dossier de l’entrée n’y figure plus. Si une ancienne version est déjà en ligne, [remplacez-la chez votre hébergeur](/fr/cookbook/publish-a-folder/#verifier-la-mise-en-ligne) et vérifiez l’ancienne adresse.

## La page manque dans le menu

Commencez par le dossier de l’entrée. Il lui faut au moins un bloc, par exemple un texte ou une photo.

- `draft.webt` dans l’entrée la retire de la version à publier. Un seul fichier dans la collection ne met pas ses entrées en brouillon.
- `unlisted.webt` dans l’entrée **ou dans une collection qui la contient** retire le lien des listes. La page reste accessible à son adresse.

[Comparer les trois fichiers de visibilité](/fr/features/draft-ignore-and-unlisted/#choisir-un-fichier).

Si l’entrée doit figurer dans le menu et qu’aucun de ces fichiers ne l’écarte, regardez si le thème utilise un [plan de navigation](/fr/reference/navigation-plans/#liste-manuelle). Vérifiez que l’entrée y figure.

## Plusieurs entrées se retrouvent sur la même page

Vérifiez si un fichier de contenu se trouve dans le dossier de la collection, à côté des dossiers des entrées. webette lit alors toute la collection comme une seule entrée.

Pour ajouter un texte au-dessus de la liste, créez un sous-dossier `index` dans la collection. Placez le texte à l’intérieur, comme dans [l’exemple de présentation d’une collection](/fr/features/navigation-and-indexes/#presenter-une-collection).

## Un template est introuvable

Choisissez le dossier qui contient `webette.config.ts`. Vérifiez la casse et les extensions des fichiers.

Pour `root: "_templates"` et `layout: "layout/entry.hbs"`, le chemin complet est `_templates/layout/entry.hbs`. [Comparez les cinq chemins](/fr/developers/first-site/#indiquer-ou-trouver-les-templates).

Si le fichier existe, examinez aussi les [réglages de mise en page de l’application webette](/fr/reference/site-settings/#mise-en-page). Ils peuvent remplacer un chemin de la configuration.

## Le plugin ne fait rien

Commencez par le journal de **Générer**. Cherchez le nom du plugin et son premier message d’erreur. Si vous utilisez une cartouche, vous pouvez transmettre ce message à son auteur.

Si vous développez le site, ouvrez le [modèle local](/fr/reference/model-and-history/#retrouver-les-entrees-et-les-index). La copie préparée par **Publier** exclut ce dossier.

1. Vérifiez le chemin dans `plugins`. Dans `_public/_model/site.json`, cherchez l’identifiant du plugin (`pluginId`) dans la liste `plugins`.
2. S’il manque, [vérifiez le README et le module](/fr/reference/write-a-plugin/#charger-un-plugin). L’application peut accepter le ZIP alors que le moteur ignore un plugin dont le README est incomplet.
3. S’il est présent, vérifiez [quand son hook est appelé](/fr/reference/write-a-plugin/#ordre-des-hooks). En particulier, `onBuilt` ne se lance pas avec **Test**.

## Une cartouche est refusée

Prenez le ZIP d’origine, sans le décompresser ni le recompresser dans un dossier supplémentaire. Si c’est votre propre ZIP, [contrôlez le format et les limites](/fr/reference/cartridge-format/#zip-refuse).

## Le site publié a perdu ses styles

Dans le HTML de la page, repérez la balise `<link rel="stylesheet">`. Ouvrez l’adresse de son attribut `href` sur le site publié. Par exemple, pour `href="/assets/style.css"`, essayez `https://example.org/assets/style.css` en remplaçant le domaine par le vôtre.

Si le serveur répond 404, vérifiez que `assets` se trouve à côté de `index.html` et que le site est à la racine du domaine. [Vérifiez le contenu envoyé](/fr/cookbook/publish-a-folder/#envoyer-les-fichiers-a-un-hebergeur).

Toujours bloqué ? [Préparez un exemple minimal pour signaler le problème](/fr/reference/logging/#signaler-un-probleme).
