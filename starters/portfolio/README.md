# Mica

[Browse the portfolio](https://hub.webette.org/assets/portfolio/) · [Guide en français](_guide/fr) · [English guide](_guide/en)

Mica is a French portfolio with six projects. The pictures and silent film come
from public collections. Each project has a folder, a permanent address and
a background taken from its first picture when webette builds the site.

## Make it yours

In webette Nightly, choose **Folder → Insert a cartridge…** and select
`starter-portfolio.zip`. Review the four plugins and accept the complete
cartridge only if you trust its source. If you have already extracted it,
open the folder that contains `webette.config.ts`.

Press **Test**, then **Website**. In `Projets`, create a folder called
`00 My first project` and put a picture inside. It now opens the site.
See **Settings → Site guide** for five short edits. You can also read them
in [English](_guide/en) or [French](_guide/fr) in any text editor.

Open the menu and type `tourner` to find the film by its file name.
The menu uses `webette.json` for project titles, summaries, dates, tags,
media names and the text in the details panel. Anyone can read this file.
If you turn off **Share site data for search and filters** in **Settings →
Site**, the project pages and arrows still work without search or filters.

- The number at the start of each file or folder name sets the order.
  The rest of a picture's name describes it to people using a screen reader.
- Add a film with `01 Film.mp4` and choose its cover with `01 Film.jpg`.
  For a public Vimeo film, put its URL in `01 Film.vimeo.txt` beside the cover
  instead of adding the video file. Only opening that film contacts Vimeo.
- Write one tag per line in `tag.webt`, a paragraph in `description.webt`
  and an optional date like `2025-07-10` in `created.webt`. A Markdown file
  can add links and credits. Replace the sample projects with your own.
- In **Settings → Site settings → Site details**, change the name in the header.
  Put `symbole.png` in `_logo` to add a symbol, `logo.svg` to replace the whole
  signature or `icone.png` to set the tab icon. A name alone works too.
- Edit `01 À propos` and `02 Contact`. The example address cannot receive mail.
  Change both occurrences and remove the note. For a new menu page, create a
  folder alongside `Projets` and add a text file.

## Navigate

Use **←** and **→** or swipe to move between projects. Select a tag to
filter the collection, then select it again to clear the filter. **M** opens
the menu. **I** or **↓** opens the current project details. **L** or **↑**
enlarges the focused picture or the first work. Inside the viewer, arrows and
swipes stay within the project. **Escape** closes the current panel.

## What runs locally

The templates, styles and browser script live in `_templates`. The site
loads four local plugins from `webette.config.ts` when you preview or build.

- [Image color](_plugins/image-color/README.md) calculates the background.
- [Media covers](_plugins/media-covers/README.md) pairs films with pictures
  and makes still frames for visitors who prefer reduced motion.
- [Entry dates](_plugins/entry-dates/README.md) reads project dates.
- [Site logo](_plugins/site-logo/README.md) prepares the signature and tab icon.

All six sample projects work offline. The published copy contains the pages
and their media. The plugins, instructions and source templates stay local.

## Credits

Portfolio design based on Romain “Artwo” Rouault's portfolio. Code and
templates are under Apache 2.0. Original webette text is under CC BY 4.0.
See [sources and rights for each work](_starter/SOURCES.md) for the public
domain and CC0 materials. DM Sans is under the [SIL Open Font License](_templates/assets/OFL-DM-Sans.txt).
The licences for the starter do not apply to your own work.
