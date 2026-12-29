# Médias d’une collection

Dans la collection, créez un dossier `_assets`. Glissez-y une photo, un son ou une vidéo à utiliser pour l’ensemble de la rubrique.

```text
Lettres/
├── _assets/
│   └── 01 Lever de soleil.jpg
└── 01 Au petit jour/
    └── 01 Récit.md
```

La photo appartient à la collection **Lettres**. Elle peut servir de couverture sur la page d’index. Pour la montrer dans un article, vous pouvez aussi la ranger dans l’entrée correspondante.

## Affichez la première photo

```hbs
{{#with (firstBlockOfType collection.assets "image")}}
  {{image this alt=name variant="medium"}}
{{/with}}
```

webette traite les médias de la collection et ceux des entrées de la même façon. Gardez les polices et les styles propres à votre modèle dans `_templates/assets`.
