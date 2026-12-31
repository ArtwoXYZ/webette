# Ajouter une photo

Dans la cartouche [Mon site](/fr/concept/start/#ouvrir-la-cartouche-du-manuel), copiez une photo JPEG dans `Ma collection/01 Mon entrée`. Pour suivre l’exemple, nommez-la `02 Photo.jpg`.

La photo devient le deuxième [bloc](/fr/reference/glossary/#bloc) de l’entrée. Dans **Test → Site web → Ma collection → Mon entrée**, elle apparaît après le texte de `01 Texte.md`.

## Placer la photo dans le texte

Dans `01 Texte.md`, ajoutez la ligne qui commence par `!` à l’endroit voulu. Les crochets contiennent une description utile si la photo n’est pas visible. Remplacez-la par celle de votre photo.

```md
J’ai réservé un coin de la cuisine pour mes semis.

![Trois pots près de la fenêtre](block: 02 Photo.jpg)

## Le matériel
```

La photo doit maintenant apparaître une seule fois, avant « Le matériel ». Utilisez le nom du fichier avec son numéro et son extension.

## Ajouter une légende

Remplacez la ligne de l’image par celle-ci. `figure: true` regroupe la photo et sa légende. La description entre crochets reste le texte de remplacement.

```md
![Trois pots près de la fenêtre](block: 02 Photo.jpg, figure: true, caption: Jour 1)
```

## Choisir une taille

Ajoutez `variant: small`, `medium`, `large` ou `default` dans les parenthèses après le nom du fichier, précédé d’une virgule. Si la variante manque, le site peut afficher l’original.

Pour produire les variantes, ajoutez ce champ à côté de `site` dans `webette.config.ts` ou adaptez le champ `images` existant. Les [réglages des images](/fr/reference/media-settings/#images) donnent les largeurs et formats disponibles.

```ts
images: {
  requiresImageEngine: true,
  format: "webp",
  quality: 80,
},
```

## Si la photo apparaît deux fois

Le template doit vérifier si le Markdown a déjà placé l’image. Dans [le partial de blocs](/fr/developers/templates/#creer-un-partial), la condition sur `content.meta.renderedInline` empêche une seconde apparition.

Pour un layout qui ne traite que les photos, voici la boucle complète.

```hbs
{{#each blocks}}
  {{#if (eq type "image")}}
    {{#unless content.meta.renderedInline}}
      {{image this alt=name variant="medium"}}
    {{/unless}}
  {{/if}}
{{/each}}
```
