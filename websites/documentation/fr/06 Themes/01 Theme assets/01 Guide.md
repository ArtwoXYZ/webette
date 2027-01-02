# CSS, scripts et polices

## Dossier et adresse publique

| Clé | Valeur d’exemple | Rôle |
| --- | --- | --- |
| `templates.root` | `"_templates"` | Dossier du thème |
| `templates.assets.dir` | `"assets"` | Dossier à copier, à l’intérieur du thème |
| `templates.assets.publicBase` | `"/assets"` | Début de l’adresse publique |

Avec ces [réglages](/fr/reference/site-configuration/#templates-et-assets), `_templates/assets/style.css` devient `/assets/style.css`. [`{{asset 'style.css'}}`](/fr/reference/template-helpers/#images-et-assets) donne cette adresse.

## Feuilles de style et polices

Dans le `<head>` du [wrapper](/fr/reference/template-context/#wrapper)

```hbs
<link rel="stylesheet" href="{{asset 'style.css'}}">
```

Dans `style.css`, les chemins partent du dossier de la feuille de style. `url("fonts/texte.woff2")` → `/assets/fonts/texte.woff2`

### Cibler le Markdown

La classe `webt-md` identifie les éléments HTML issus du [Markdown](/fr/features/augmented-markdown/).

```css
a.webt-md { text-decoration: underline; }
img.webt-md { max-width: 100%; height: auto; }
```

## JavaScript côté navigateur

Dans le wrapper pour toutes les pages ou dans le layout concerné.

```hbs
<script src="{{asset 'search.js'}}" defer></script>
```

Un [script de recherche](/fr/cookbook/search-articles/) s’exécute dans le navigateur, un [plugin](/fr/features/plugins/) à la génération. Les deux [formats de cartouches](/fr/reference/cartridge-format/#choisir-le-format) acceptent les scripts dans les assets du thème.

## Fichier introuvable

Vérifiez la casse du nom et la présence du fichier dans le site généré. `asset` ajoute déjà le préfixe public.
