# Changer la page d’accueil

La page d’accueil et les index de collection peuvent partager un [layout](/fr/reference/glossary/#layout). Dans ce cas, modifier ce fichier affecte plusieurs pages.

Prenons un site dont l’accueil affiche un texte de bienvenue et un lien vers **Ma collection**. La collection contient une entrée, **Mon entrée**.

Le texte de bienvenue est un bloc du dossier `index`. La présentation des deux index vient du [layout](/fr/developers/templates/#partager-le-rendu-entre-les-layouts) `_templates/layout/index.hbs`. Si votre thème lui donne un autre nom, vous le trouverez dans `templates.default.index`.

## Changer le texte seul

Dans le dossier `index` situé à la racine du site, modifiez le bloc de bienvenue, ici `01 Accueil.md`. Ouvrez l’aperçu avec **Test → Site web**.

L’accueil affiche votre nouveau texte. L’index de **Ma collection** garde le sien. Pour changer le texte, c’est tout ce qu’il faut faire.

## Créer un layout

Pour donner à l’accueil sa propre mise en page, créez `_templates/layout/home.hbs`. Les lignes dans `{{#each collections}}` se répètent pour chaque collection du site.

Dans cet exemple, `{{> blocks}}` affiche le texte de bienvenue. Si votre thème n’a pas de [partial `blocks`](/fr/developers/templates/#creer-un-partial), remplacez cette ligne par le code qui affiche les blocs dans votre layout actuel.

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

La deuxième boucle garde les liens vers les entrées placées à la racine, par exemple la page de contact. Si le site n’en a aucune, elle n’affiche rien. Ce layout regroupe donc les collections avant les entrées indépendantes.

Enregistrez le fichier. L’accueil reste identique pour l’instant, car il utilise encore `index.hbs`.

## Affecter le layout à l’accueil

Dans `webette.config.ts`, la règle `templates.custom.index.root` désigne uniquement l’accueil. Si `templates` n’a pas encore de clé `custom`, ajoutez cette ligne juste après l’ouverture de l’objet `templates`, avant les autres champs.

```ts
"custom": { "index": { "root": "layout/home.hbs" } },
```

Si `custom` contient déjà une règle, gardez-la. Ajoutez `"index": { "root": "layout/home.hbs" }` dans `custom` ou, si `index` existe aussi, seulement `"root": "layout/home.hbs"` dans `index`. Séparez les champs par une virgule. Pour une [cartouche](/fr/reference/cartridge-format/), gardez les guillemets doubles et laissez le dernier champ sans virgule.

Relancez **Test** et cliquez sur **Explorer · Ma collection →**. L’adresse se termine par `/ma-collection/` et la liste contient toujours **Mon entrée**. Revenez à l’accueil pour vérifier le nouveau texte du lien.

Pour revenir en arrière, retirez la règle ajoutée. Pour cibler une seule collection ou une entrée, consultez [le choix du layout](/fr/reference/template-context/#choix-du-layout).
