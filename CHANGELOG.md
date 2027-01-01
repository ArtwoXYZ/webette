# Changelog

Changes to the webette engine and desktop app.
The format and the release steps are described in
[docs/versioning.md](docs/versioning.md).

## Unreleased

### Added

- Let visitors search and filter a site using one `webette.json` file.
  Portfolio and the handbook cartridge include search. In **Settings →
  Site settings → Site details**, choose whether to share the file.
  The working model stays on your computer. RSS and Standard.site use
  the same listed entries even when the file is switched off.

- Open a site with **Folder → Open from Git…**. One local checkout can
  hold several sites. With Git installed, check changes in the entire
  checkout and choose when to update it. Your edits stay on your computer
  until you send them with your Git client.

- Install **Webette Nightly** alongside webette to try upcoming changes.
  In **Settings → Updates**, check for a new build, download it and
  restart when you’re ready. Nightly keeps its own settings and editable
  Playground folders.

- Insert a cartridge that comes with its own plugins. The console lists
  the plugins and asks once whether you trust the whole cartridge before
  it creates the folder. Plugins run on your computer during a preview or
  build. Eject the cartridge if you are unsure where it came from.

- Cartridges with plugins can now include music and sound effects. Play
  [The Night Line](https://hub.webette.org/assets/game/) in a browser or
  insert the [visual novel](https://hub.webette.org/starters/game/) to
  write a different story.

- Read a site's private guide in **Settings → Site guide**. Open the
  [Portfolio cartridge](https://hub.webette.org/starters/portfolio/)
  for five examples in English and French, from changing the first
  picture to adding a film and replacing the site name with your logo.

- Open **Folder → Tutorial** in English or French. The Playground follows
  the console language and keeps your edits in a separate folder for each.

- Insert the [travel journal](https://github.com/ArtwoXYZ/webette/releases/download/nightly/starter-carnet.zip)
  as a cartridge. It includes two postcards, a draft and instructions in French.

- Choose the four-part console theme, Artwo’s lo-fi recording or no music
  in **Settings → Music**. Set the music volume separately from button
  sounds. The console remembers your choices, including **Mute**.

- **Test** opens a temporary preview. Editing a draft, reloading the
  preview or pressing **Stop** leaves the last build intact.

- **Build** puts the complete site for visitors in `_public/` or your
  chosen output folder. You can upload everything inside it. Drafts,
  the working model and local settings stay on your computer. Build an
  older site once before uploading it. webette keeps the dates and
  saves the old model in `.webette/previous-model/`.

- **Publish → Publish via SFTP…** checks the last build against your
  server and sends the files you reviewed. To include later edits, build
  again. **Previous version…** lets you restore the previous upload.

- After **Build**, see how many pages webette made and how many drafts
  it left out. Open the folder, reveal its location or go straight to
  the publishing choices. The report counts home pages, collection indexes,
  tags and pages rendered by plugins.

- Six starter sites are available as separate ZIPs. Start a blog or a travel
  journal, show a portfolio, pin images, write a handbook or play a text adventure.
  Each site includes a first edit to try.

- Choose **Folder → Insert a cartridge** to preview a starter. Slide it
  into the console or press **Insert**. The catches click and the light
  turns green when you can name the new folder. **Eject** leaves your
  current site alone.

- Two optional publishing plugins prepare Standard.site documents and
  Wayback Machine capture requests. Check the local plans before choosing
  to send anything.

- The optional Video plugin uses FFmpeg to make a poster, read duration,
  dimensions and codec, and optionally create an MP4 copy. Unchanged
  videos reuse the local cache.

- Two optional plugins for journals. Entry dates uses `created.webt` and
  `updated.webt` for the dates on your pages, their order and the sitemap.
  RSS writes `feed.xml` for the collections you choose.

- Change site details, layouts, build, preview, Markdown and image settings
  from the console. Use the original values again or undo the last change
  without editing your TypeScript.

- The console points to Folder, Test and Website in turn. Bebette reacts
  when a site first builds, a page changes or a build fails. Open Settings
  for the live activity log, language and information about webette.

- **Desktop app downloads**: each release now comes with the desktop app for
  Linux, macOS and Windows, so webette can be used without installing Bun.
  The builds are not signed yet: macOS and Windows ask for a confirmation the
  first time a downloaded version is opened. On Linux, the app needs WebKitGTK
  and the AppIndicator library (`libwebkit2gtk-4.1-0` and
  `libayatana-appindicator3-1` on Debian and Ubuntu).
- **The tutorial comes with the app**: the desktop app offers its tutorial
  site from the first launch, in a copy of its own that you can change freely.

### Improved

- Start the Playground with one word. The first lesson shows which file
  to open and where your edit will appear. Follow **Next lesson** to keep
  going or browse by topic from the lesson list. If you have an older
  copy, **Folder → Previous tutorial** reopens it with your edits intact.
  Lesson links open the manual and catalogue in the language you chose.

- The Playground’s red key lights up on hover and keyboard focus. Open
  **Folder → Tutorial** to get the new key in a Nightly 2026.12.30.1
  Playground. webette updates only the original, unedited stylesheet
  and saves a backup beside the tutorial folder.

- You can press the console keys right up to the edge of their frames.
  **Test** glows warm ivory while your preview runs. On the first preview,
  the three Bebettes appear together beside a single **Ready** indicator.

- Saving text in **Test** no longer makes webette resize the same photos
  and icons on every pass. The preview keeps recent conversions in memory
  and checks the contents of the files again when you save.

- If another app uses the preview port, choose **Use a free port**.
  The change lasts for one preview and leaves the site files alone.
  Missing templates and template errors now lead to the folder menu
  or the relevant log.

- SFTP uploads from macOS and Linux keep public pages and images readable
  by the web server even when the originals are private on your computer.
  The originals keep their permissions.

- The command line follows the terminal language unless you set one.
  French help, errors and messages use the same words as the console.
  During a preview, each save gets one confirmation. The complete steps
  stay in the journal and are available with `--verbose`.

- Open menus over the whole console. Move with the arrow keys, press
  Enter to choose and Escape to go back. Recent folders show their
  full paths. Filter the activity log to see warnings and errors.
  When a template breaks, the log points to the file and, when
  available, the line to check.

- The Playground now shows the folder names beside the lessons on
  wide screens. Try adding your own page, changing its address and
  editing the title separately. The tutorial also includes keyboard
  navigation, an album, a map and a publication checklist.

- A site no longer inherits another site's helpers or layouts. Changing
  an imported plugin file takes effect on the next build. If a plugin
  fails during rendering, webette keeps the last working site. If its
  final action fails after the build, the console names the plugin and
  tells you the site was saved.

- The desktop app uses Electrobun 2 and Bebette’s pixel icon. Installed
  copies keep their tutorial edits, language and recent folders.

- A broken template leaves the last successful site in place. Dates survive
  full rebuilds. A model or structure export leaves your pages and assets alone.

- **Choose a preview port** with `webette serve --port 8080`. Use `--port 0`
  to pick a free port. Check options with `--help` or the version with `--version`.
- **Local files stay out of previews**. The preview skips the model export,
  dotfiles, symbolic links and the sample server configuration.
- Updated the dependencies used to read media, render pages and build the app.

- **Previews stay on your computer**: `webette serve` and the app's Test button
  now only answer your own machine. Add `--share` to `webette serve` to let
  other devices on your network open the site; webette then shows the
  addresses to use.
- **Images are optimized when building from the desktop app**: the app now
  produces the same image sizes as the command line.
- **Safer local control**: the control API used by the desktop app no longer
  answers requests coming from web pages, and the output and log folders can
  no longer be set outside the site folder.

### Fixed

- Cartridges can use their own template names, asset folders and site
  settings. The console checks the files listed in the configuration.
  The console and packaging command identify missing or empty files by
  their path so the author can fix the ZIP.

- Keep the accents in folder names when extracting a download with
  Linux's `unzip` command.

- Checking changes for publication leaves the sitemap and page dates
  untouched, including dates you set with `updated.webt`.

- On smaller screens the console opens within the available desktop space,
  keeping the power button and the bottom row clear of the dock or taskbar.
- The check mark beside your language or music stays visible when you
  move to a different option or adjust the volume.

- A preview tab now stays on its own site after **Stop**, even if another
  project uses the same port. Visible tabs get the next successful save
  right away. Background tabs catch up when you return to them.

- A page and a collection with the same name now get separate addresses.
  An existing `cafe-2` keeps its name when `Cafe` and `Café` sit beside it.
  Collections in different branches can use the same local address.
  Use the full path to link to a particular album. Check any links that
  relied on a suffix added by another branch.
- If two custom routes would replace the same page, webette reports the
  address and keeps the previous build.

- A numbered page can now appear between collections in an automatic
  menu. Rename `01 About` and `02 Notes` to swap their positions, even
  if one is a single page and the other holds a set of pages.

- The folder picker opens in your home folder. The cartridge picker
  starts in Downloads when available and shows ZIP archives on Linux.
  The console waits for your choice, even on a slow disk.

- Menus keep the console in soft focus and take less work to redraw.
  The light on the next button pauses while you choose an option and
  no longer starts over when you return.

- A French Linux desktop now opens the console in French even if the
  embedded formatter defaults to English. Saving a folder or changing
  the sound leaves the system language in effect until you pick one.

- Markdown links and images work inside groups of blocks. Linking to a
  picture in a different entry leaves the picture on the current page alone.
- Links and menus follow pages renamed to make room for a tag or plugin
  page. Nested folders keep their full address.

- A draft home page now stays out of the public build. The exported
  folder tree also leaves out drafts. Excluding them is normal and
  appears in the activity log as information.
- Unlisted pages stay out of automatic tag lists, including pages inside
  nested unlisted sections. Tags such as C# and C++ keep distinct pages.

- A handwritten navigation list now keeps its own links and labels.
  Menus leave out hidden entries even when the last child is hidden,
  and highlight the right page when several sections share a title.

- Two pages with the same folder name in different collections now
  use their own layouts. A page at the site root keeps its default layout.

- Headings and footnotes now have distinct links across the files of
  one page. Markdown plugins run once per block and external links
  respect your settings after webette resolves internal links.

- Code examples and plain text keep the spaces you wrote, even when the
  page layout and its partials are indented.

- A broken settings file now stops the build before cleanup. Editing a file
  imported by the settings also updates the preview.
- Missing folders and incorrect command options are reported before webette
  creates any files. Previews open filenames with spaces or accents and
  recover after a failed save.

- **Stable page dates**: root entries and index folders no longer get a new
  date on every build. `sitemap.xml` and the dates shown on pages now only
  change when the content does.

### Docs

- **What webette exposes on your machine**: `docs/privacy.md` lists the local
  servers, what is written where, and what the app opens outside its window.
