# CSS, scripts and fonts

## Folder and public URL

| Key | Example | Purpose |
| --- | --- | --- |
| `templates.root` | `"_templates"` | Theme folder |
| `templates.assets.dir` | `"assets"` | Folder to copy inside the theme |
| `templates.assets.publicBase` | `"/assets"` | Public path prefix |

With these [settings](/reference/site-configuration/#templates-and-assets), `_templates/assets/style.css` becomes `/assets/style.css`. [`{{asset 'style.css'}}`](/reference/template-helpers/#images-and-assets) returns this URL.

## Stylesheets and fonts

In the `<head>` of the [wrapper](/reference/template-context/#wrapper)

```hbs
<link rel="stylesheet" href="{{asset 'style.css'}}">
```

CSS paths are relative to the stylesheet folder. `url("fonts/text.woff2")` → `/assets/fonts/text.woff2`

### Style Markdown elements

The `webt-md` class identifies HTML elements generated from [Markdown](/features/augmented-markdown/).

```css
a.webt-md { text-decoration: underline; }
img.webt-md { max-width: 100%; height: auto; }
```

## Browser JavaScript

Place the script in the wrapper for all pages or in the relevant layout.

```hbs
<script src="{{asset 'search.js'}}" defer></script>
```

A [search script](/cookbook/search-articles/) runs in the browser. A [plugin](/features/plugins/) runs at build time. Both [cartridge formats](/reference/cartridge-format/#choose-a-format) accept browser scripts in the theme assets.

## Missing file

Check the file name’s case and the file’s presence in the build. `asset` already adds the public prefix.
