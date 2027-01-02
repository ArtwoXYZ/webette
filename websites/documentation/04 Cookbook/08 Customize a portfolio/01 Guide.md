# Customize a portfolio

[Open Mica](https://hub.webette.org/assets/portfolio/) and use **←** and **→** to switch projects. Each project takes its background color from its first picture. You’ll add a project at the start of the series, edit its details and put your name on the site.

## Open the Portfolio cartridge

Download the [Portfolio cartridge](https://hub.webette.org/starters/portfolio/) and [insert the ZIP](/concept/learn-more/#insert-the-zip). Name the folder `my-portfolio`.

Before confirming, compare the names under **Included plugins** with the ones for this cartridge.

| [Plugin](/reference/glossary/#plugin) | Role in Portfolio |
| --- | --- |
| `entry-dates` | Reads the date of each project. |
| `image-color` | Calculates the background color from the first image. |
| `media-covers` | Pairs each film with its cover. |
| `site-logo` | Finds your logo or symbol. |

Accept the [cartridge](/reference/glossary/#cartridge) only if you trust its source.

Choose **Test → Website**. Mica is a French site. The paths below start at `my-portfolio` and keep the original French folder names so you can find them. An English guide is also available under **Settings → Site guide**.

## Add a project

1. Press **Folder**, open `Projets` and create `00 My project`. The `00` prefix puts it before the examples.
2. Drop in two pictures with very different colors. Name them after what they show, starting with a number. The rest of the name supplies a description for screen readers.
3. Return to the portfolio home page. Open the first picture. The arrow keys now move between pictures in this project. **Escape** closes the viewer.

<figure class="example">
  <div class="files"><b>Projets</b><span class="folder new">00 My project</span><span class="inside">01 Blue house.jpg</span><span class="inside">02 Yellow door.jpg</span></div>
  <div class="swatches" role="img" aria-label="A house and a door on a blue background that matches the first picture."><span></span><span></span></div>
  <figcaption>In Portfolio, each project is an entry in the Projets collection. Its first picture sets the background color.</figcaption>
</figure>

To try the other background, change `02` to `00` in the door’s file name. The door comes before the house and the background takes on its color.

The [image color plugin](https://hub.webette.org/plugins/image-color/) has already calculated the new background by the time the browser receives the page. Restore `02`.

## Edit the project details

In your project folder, create any of these files you need.

| File | What to write |
| --- | --- |
| `description.webt` | One paragraph, such as “Two colors on the way to the market.” |
| `tag.webt` | One tag per line, such as `photography` and `architecture` on separate lines. |
| `created.webt` | A date such as `2025-07-10`. |
| `04 Credits.md` | Links and credits in [Markdown](/features/augmented-markdown/#write-text). |

In this example `01` and `02` are photos and `03` is a film. Portfolio groups text blocks in the details panel. The `04` prefix orders the credits among those texts and leaves the picture sequence unchanged.

Press **I** or click **Infos**. The project title comes from the folder. Rename it `00 On the way` to see the change.

If you added `tag.webt`, the tags appear both in the panel and at the bottom of the screen below the work. Press **Escape** to close the panel. Select **#photography** below the pictures to browse only those projects. Select the tag again to clear the filter.

If the tags don’t fit on one line, the **+** button with a number opens the full list in the panel. **M** opens the portfolio menu.

## Find a project

Open the portfolio menu and type `tourner` in the search field. You’ll find **Danse serpentine**. The word “tourner” comes from the name of the video block, **La danseuse fait tourner sa robe**.

The theme also looks up project titles, details and tags. Search and filters in the menu both use `webette.json`. You can [check what you’re sharing](/reference/site-settings/#search-and-filters) before publishing your portfolio.

## Add a film and its cover

Put `03 My film.mp4` and `03 My film.jpg` beside your pictures. The two names must match up to the extension, including the number. The cover appears once and opens the film.

Your JPEG supplies the poster. The `media-covers` plugin pairs it with the film by name. You can do this exercise without installing FFmpeg.

For a public Vimeo film, keep the JPEG. Replace the MP4 with `03 My film.vimeo.txt` and put the URL alone on one line. The site contacts Vimeo when the viewer opens the film.

## Change the name, logo and contact details

In [Site details](/reference/site-settings/#title-and-address), replace **Mica** with your name. Find `_logo` next to `Projets`.

- Leave `_logo` free of images to show the name alone.
- Add `symbole.png` for an image next to the name.
- Add `logo.svg` to replace the entire signature. A logo takes precedence over a symbol.
- Add `icone.png` to set a separate browser tab icon.

Edit `01 À propos/01 Collection.md` and `02 Contact/01 Adresse.md`. Replace the sample address twice, in the text and after `mailto:`.

Remove the italic note. Open **Contact** from the menu and check the email recipient.

Before you [publish your portfolio](/cookbook/publish-a-folder/), move unused examples **outside `my-portfolio`**. If they sit alongside `Projets`, webette can still turn them into pages. Keep the credits required by works you use.
