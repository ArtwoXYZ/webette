# Portfolio cartridge

[Download Portfolio](https://hub.webette.org/starters/portfolio/) · [View Mica](https://hub.webette.org/assets/portfolio/) · [Insert the ZIP](/concept/learn-more/#insert-the-zip)

## Projects

In this cartridge, the `Projets` collection groups the portfolio entries. Each subfolder is a project. Its images and videos form the full-screen sequence. Text blocks appear in the details panel.

| In a project folder | Effect |
| --- | --- |
| Folder name without its number | Project title |
| `01 Façade.jpg` | The number sets the order. The name without number or extension supplies alternative text |
| `description.webt` | Summary |
| `tag.webt` | One tag per line. Click a tag to apply or remove a filter |
| `created.webt` | [Project date](/features/tags-and-dates/#set-a-date) |
| `.md` | Credits and links in [Markdown](/features/augmented-markdown/) |

## Movies and covers

| Files in the same folder | Effect |
| --- | --- |
| `03 Film.mp4` + `03 Film.jpg` | One thumbnail. The JPEG acts as the poster without FFmpeg |
| `03 Film.vimeo.txt` + `03 Film.jpg` | Public Vimeo URL alone in the text file. The browser contacts Vimeo when the viewer opens the movie |

The `media-covers` plugin matches names including the number. Use one cover per movie. `image-color` derives the background color from the project’s first image.

## Name, logo and contact details

| Location | Role |
| --- | --- |
| [`site.title`](/reference/site-settings/#title-and-address) | Name shown when there is no logo |
| `_logo/symbole.png` | Symbol next to the name and browser tab icon |
| `_logo/logo.svg` | Replaces the name and symbol in the header |
| `_logo/icone.png` | Tab icon independent of the logo |
| `01 À propos/01 Collection.md` | About text |
| `02 Contact/01 Adresse.md` | Visible address and `mailto:` link target |

The `site-logo` plugin checks files directly inside `_logo/` in this order — PNG, WebP, JPG, JPEG, SVG.

## Search and shortcuts

The menu uses [`webette.json`](/reference/site-settings/#search-and-filters) to search titles, project details, tags and image and video block names.

| Key | Action |
| --- | --- |
| `←`, `→` | Previous or next project. In the viewer, previous or next media file |
| `I` | Project details |
| `M` | Menu |
| `Esc` | Close the panel or viewer |

Before publishing, move unused projects outside the site folder. Keep the credits for works you use.
