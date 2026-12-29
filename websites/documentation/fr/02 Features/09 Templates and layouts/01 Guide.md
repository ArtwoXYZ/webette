# Modèles et mise en page

Les entrées fournissent les mots et les images. Les modèles de page décident de leur place. Vous pouvez écrire, déplacer ou retirer des pages sans toucher aux modèles de votre cartouche.

## Ouvrez le dossier des modèles

Dans le site, ouvrez `_templates`. Le fichier `wrapper.hbs` contient ce qui entoure les pages, comme l’en-tête et le pied de page. Les fichiers de `layout` organisent les entrées, les index et les pages d’erreur. Le dossier `partial` contient des morceaux de page à réutiliser à plusieurs endroits.

```text
_templates/
├── wrapper/wrapper.hbs
├── layout/
│   ├── index.hbs
│   ├── post.hbs
│   ├── not-found.hbs
│   └── access-forbidden.hbs
├── partial/blocks.hbs
└── assets/style.css
```

## Modifiez les titres du blog

Dans la cartouche **Blog**, ouvrez `_templates/layout/post.hbs`. Repérez `{{displayName entry}}` et ajoutez un mot juste devant. Lancez **Test**, enregistrez le fichier et ouvrez deux billets. Les deux titres ont changé. Les dossiers ont gardé leur nom.

## Choisissez une autre mise en page

Dans **Réglages → Réglages du site → Modèles**, choisissez un fichier du site pour les entrées ou les collections. Dans `webette.config.ts`, vous pouvez aussi donner sa propre mise en page à une entrée.

Consultez les [données disponibles dans un modèle](/fr/reference/template-context/) et les [fonctions de mise en page](/fr/reference/template-helpers/).
