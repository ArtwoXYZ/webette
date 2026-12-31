# Afficher les médias dans un thème

Un [bloc](/fr/reference/glossary/#bloc) image, audio ou vidéo a une adresse publique. Le thème décide s’il faut l’afficher, à quelle taille et à quelle place. Les exemples ci-dessous utilisent la liste `blocks` d’une entrée.

## Afficher une photo une seule fois

Une photo présente dans le dossier peut déjà apparaître entre deux paragraphes grâce au [lien Markdown](/fr/features/images/#placer-la-photo-dans-le-texte). webette marque alors le bloc image avec `content.meta.renderedInline`.

Dans la boucle, testez ce champ avant d’appeler le [helper image](/fr/reference/template-helpers/#images-et-assets).

```hbs
{{#each blocks}}
  {{#if (eq type "image")}}
    {{#unless content.meta.renderedInline}}
      {{image this alt=name variant="medium"}}
    {{/unless}}
  {{/if}}
{{/each}}
```

Cette boucle ne traite que les photos. Pour garder également les textes et les lecteurs, reprenez la condition sur `renderedInline` dans la branche `image` de votre [partial](/fr/developers/templates/#creer-un-partial).

## Générer les tailles d’image

`variant="medium"` demande la version moyenne. Pour la générer, ajoutez ce champ à côté de `site` dans `webette.config.ts` ou adaptez votre champ `images`.

```ts
images: {
  requiresImageEngine: true,
  format: "webp",
  quality: 80,
},
```

Relancez le build. Inspectez `content.variants` sur le bloc pour retrouver les tailles produites. Une variante peut reprendre l’original si l’image est déjà assez petite. [Largeurs et formats disponibles](/fr/reference/media-settings/#images).

## Ajouter les contrôles au thème

Dans le contexte d’un bloc audio ou vidéo, `route` contient l’adresse du fichier copié pour le navigateur. Les balises HTML fournissent les contrôles de lecture.

```hbs
{{#each blocks}}
  {{#if (eq type "audio")}}
    <audio controls preload="metadata" src="{{route}}" aria-label="{{name}}"></audio>
  {{else if (eq type "video")}}
    <video controls preload="metadata" src="{{route}}" aria-label="{{name}}"></video>
  {{/if}}
{{/each}}
```

Pour combiner les deux exemples, gardez une seule boucle sur `blocks`, avec une branche par type de bloc. Vous pouvez réutiliser cette boucle dans plusieurs layouts grâce à [un partial pour les blocs](/fr/developers/templates/#creer-un-partial).

Si le lecteur reste vide, ouvrez son adresse directement dans le navigateur. Vérifiez le format du fichier et les chemins dans les réglages [audio](/fr/reference/media-settings/#audio) et [vidéo](/fr/reference/media-settings/#video).
