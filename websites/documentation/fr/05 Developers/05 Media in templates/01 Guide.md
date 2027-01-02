# Images, audio et vidéo

Dans `{{#each blocks}}`, `this` désigne le bloc courant.

| Champ | Valeur |
| --- | --- |
| `type` | `"image"`, `"audio"` ou `"video"` pour un média |
| `name` | Nom sans numéro ni extension |
| `route` | Adresse publique du fichier |
| `content.meta.renderedInline` | Image déjà insérée dans le Markdown |
| `content.variants` | Variantes de l’image |
| `content.meta.poster` | Adresse de l’affiche fournie par le plugin Vidéo |

## Afficher une image une seule fois

```hbs
{{#each blocks}}
  {{#if (eq type "image")}}
    {{#unless content.meta.renderedInline}}
      {{image this alt=name variant="medium"}}
    {{/unless}}
  {{/if}}
{{/each}}
```

Le [bloc de texte](/fr/features/images/) affiche déjà les images insérées en Markdown. Le test sur `renderedInline` évite de les répéter sur la même page. [Réutiliser l’image ailleurs](/fr/features/reuse-a-block/) conserve son affichage d’origine.

### Générer les tailles d’image

`variant="medium"` demande la version de 960 px par défaut. Pour produire les [variantes](/fr/reference/media-settings/#images), ajoutez cette propriété à `webette.config.ts`.

```ts
"images": {
  "requiresImageEngine": true,
  "format": "webp",
  "quality": 80
},
```

## Ajouter les contrôles au thème

```hbs
{{#each blocks}}
  {{#if (eq type "audio")}}
    <audio controls preload="metadata" src="{{route}}" aria-label="{{name}}"></audio>
  {{else if (eq type "video")}}
    <video controls preload="metadata" src="{{route}}" aria-label="{{name}}"></video>
  {{/if}}
{{/each}}
```

[Durée, débit et autres données du bloc audio](/fr/reference/media-settings/#audio)

## Ajouter une affiche au lecteur

Dans la branche `video`, avec le [plugin Vidéo](https://hub.webette.org/fr/plugins/video/).

```hbs
<video controls preload="metadata" src="{{route}}" aria-label="{{name}}"
       {{#if content.meta.poster}}poster="{{content.meta.poster}}"{{/if}}>
</video>
```

Le lecteur conserve le fichier vidéo d’origine. [Options de l’affiche et du MP4](https://tangled.org/artwo.xyz/webette/blob/main/plugins/video/README.md)

## Sous-titrer une vidéo

Dans `<video>`, pour un fichier [WebVTT](https://developer.mozilla.org/fr/docs/Web/API/WebVTT_API/Web_Video_Text_Tracks_Format) du dossier [des assets du thème](/fr/themes/theme-assets/).

```hbs
<track kind="captions" src="{{asset 'entretien.fr.vtt'}}"
       srclang="fr" label="Français" default>
```

**`entretien.fr.vtt`**

```text
WEBVTT

00:00:00.500 --> 00:00:02.500
Où faut-il placer la vidéo ?

00:00:03.000 --> 00:00:05.000
Dans le dossier de l’entrée.
```

### Une piste par vidéo

Cette convention utilise les slugs de la collection, de l’entrée et du bloc. Elle suppose une piste par vidéo de la collection.

```hbs
{{#if @root.collection}}
  <track kind="captions" srclang="fr" label="Français" default
         src="{{asset 'sous-titres'}}/{{@root.collection.slug}}/{{@root.entry.slug}}/{{slug}}.fr.vtt">
{{/if}}
```

Le navigateur demande chaque fichier indiqué. Si seules certaines vidéos ont des sous-titres, conditionnez la balise `<track>` à leur `route`. Les [cartouches](/fr/reference/cartridge-format/) n’acceptent pas les fichiers `.vtt` dans le ZIP.
