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

Ce marquage vaut pour l’entrée en cours. Si **Mon autre entrée** [reprend la photo de **Mon entrée**](/fr/features/reuse-a-block/#dans-un-texte), la photo peut toujours s’afficher seule sur sa page d’origine.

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

## Sous-titrer une vidéo

Prenons [l’entretien filmé](/fr/features/audio-and-video/#placer-le-lecteur). On veut afficher deux répliques pendant la lecture de `02 Entretien.mp4`. Le fichier [WebVTT](https://developer.mozilla.org/fr/docs/Web/API/WebVTT_API/Web_Video_Text_Tracks_Format) associe chaque réplique à son début et à sa fin.

Dans le thème du cours, créez `_templates/assets/entretien.fr.vtt` en UTF-8. Gardez la ligne vide après `WEBVTT` et entre les répliques.

```text
WEBVTT

00:00:00.500 --> 00:00:02.500
Où avez-vous semé le basilic ?

00:00:03.000 --> 00:00:05.000
Dans la cuisine, près de la fenêtre.
```

Dans la branche `video` de la boucle, remplacez la balise `<video>…</video>` par ce lecteur. La condition réserve la piste à la vidéo dont `route` correspond à l’entretien.

```hbs
<video controls preload="metadata" src="{{route}}" aria-label="{{name}}">
  {{#if (eq route "/assets/video/ma-collection/mon-entree/entretien.mp4")}}
    <track kind="captions" src="{{asset 'entretien.fr.vtt'}}"
           srclang="fr" label="Français" default>
  {{/if}}
</video>
```

Dans l’aperçu, lancez le film et sélectionnez **Français** dans le menu des sous-titres. La première phrase apparaît au bout d’une demi-seconde. Adaptez les temps et l’adresse du film à votre entrée.

> [!NOTE]
> Le thème peut servir ce fichier sur un site ordinaire. Les [formats de cartouche](/fr/reference/cartridge-format/) actuels n’acceptent pas les fichiers `.vtt` dans leur ZIP.
