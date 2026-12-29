# Images

Glissez `02 Un bateau à quai.jpg` à côté de `01 Récit.md`. Si le modèle affiche les blocs d’image, la photo suit le texte. Un nom de fichier descriptif peut aussi servir de texte de remplacement aux personnes qui ne voient pas l’image.

## Placez l’image au milieu du récit

```md
Le brouillard s’est un peu levé.

![Un bateau à quai](block: 02 Un bateau à quai.jpg)

À midi, on distinguait l’autre rive.
```

Pour ajouter une légende, utilisez `figure: true` avec `caption`.

```md
![Un bateau à quai](block: 02 Un bateau à quai.jpg, figure: true, caption: Marée basse)
```

webette indique par `content.meta.renderedInline` qu’une image figure déjà dans le texte. Les modèles fournis consultent cette indication pour éviter de montrer la photo une deuxième fois.

## Choisissez une taille

Quand le traitement des images est désactivé, webette copie le fichier d’origine. Pour obtenir des versions plus légères, activez-le dans la configuration du site. Les largeurs par défaut sont de 480, 960 et 1 440 pixels. webette conserve les dimensions d’une image déjà plus petite.

```ts
images: {
  requiresImageEngine: true,
  defaultVariant: "medium",
  format: "webp",
  quality: 80,
}
```

Dans le Markdown, donnez à `variant` la valeur `small`, `medium`, `large` ou `default`. Si webette ne peut pas produire la taille demandée, il peut afficher l’original. Le journal signale un fichier illisible ou l’absence de l’outil de traitement.

## Affichez les images dans un modèle

```hbs
{{#each blocks}}
  {{#if (eq type "image")}}
    {{#unless content.meta.renderedInline}}
      {{image this alt=name variant="medium"}}
    {{/unless}}
  {{/if}}
{{/each}}
```

Les [réglages des médias](/fr/reference/media-settings/) détaillent les chemins de sortie et les champs disponibles dans vos modèles.
