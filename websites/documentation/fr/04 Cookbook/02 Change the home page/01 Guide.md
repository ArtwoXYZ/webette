# Changer la page d’accueil

Vous souhaitez changer la phrase de bienvenue sur la page d’accueil ou modifier la présentation de toute la page ? Dans le premier cas, ouvrez le bloc de texte de l’accueil. Dans le second, vous aurez besoin d’un [layout](/fr/reference/glossary/#layout).

Dans **Mon site**, l’accueil et la liste des entrées de **Ma collection** sont deux [index](/fr/reference/glossary/#index). Ils utilisent [le même layout](/fr/developers/templates/#partager-le-rendu-entre-les-layouts), `_templates/layout/index.hbs`. Si vous modifiez ce fichier, vous risquez de changer les deux pages à la fois.

Pour connaître le nom de ce fichier dans votre thème, consultez `templates.default.index` dans `webette.config.ts`.

## Changer le texte seul

Ouvrez `index/01 Accueil.md` dans le dossier du site. Modifiez la phrase de bienvenue et enregistrez le fichier. Dans la console, cliquez sur **Test**, puis sur **Site web**.

Vous voyez la nouvelle phrase à l’accueil. Cliquez sur **Ma collection** pour vérifier que la liste des entrées est restée telle quelle.

## Créer un layout

Pour modifier uniquement la présentation de l’accueil, créez `_templates/layout/home.hbs`. Dans cet exemple, nous allons ajouter le mot **Explorer** et une flèche au lien de chaque collection.

La ligne `{{> blocks}}` affiche les blocs de l’accueil. La boucle `{{#each collections}}` répète le lien pour chaque collection. Si votre thème n’a pas de [partial `blocks`](/fr/developers/templates/#creer-un-partial), reprenez le code qui affiche les blocs dans votre layout actuel.

```hbs
<h1>{{site.title}}</h1>
{{> blocks}}
{{#each collections}}
  <p><a href="{{route}}">Explorer · {{displayName this}} →</a></p>
{{/each}}
{{#each rootEntries}}
  <p><a href="{{route}}">{{displayName this}}</a></p>
{{/each}}
```

La boucle sur `rootEntries` ajoute ensuite les liens des entrées hors collection, comme **Contact**. Si vous n’en avez pas, elle n’affiche rien.

Enregistrez le fichier. L’accueil reste identique pour l’instant, car il utilise encore `index.hbs`.

## Affecter le layout à l’accueil

Dans `webette.config.ts`, la règle `templates.custom.index.root` désigne uniquement l’accueil. Si `templates` n’a pas encore de clé `custom`, ajoutez cette ligne juste après l’ouverture de l’objet `templates`, avant les autres champs.

```ts
"custom": { "index": { "root": "layout/home.hbs" } },
```

Si `custom` ou `index` existe déjà, complétez la règle au niveau qui manque. Si `root` est déjà défini, notez son ancienne valeur pour pouvoir revenir en arrière, puis remplacez-la par `"layout/home.hbs"`. Gardez une seule clé `root` dans `index`.

Relancez **Test** et cliquez sur **Explorer · Ma collection →**. L’adresse se termine par `/ma-collection/` et la liste contient toujours **Mon entrée**. Revenez à l’accueil pour vérifier le nouveau texte du lien.

Pour revenir en arrière, retirez la règle ajoutée. Pour cibler une seule collection ou une entrée, consultez [le choix du layout](/fr/reference/template-context/#choix-du-layout).
