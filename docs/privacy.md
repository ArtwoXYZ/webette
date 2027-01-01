# What webette exposes on your machine

webette works on folders of your computer and starts small local servers.
This page says what each of them opens, writes and launches. The default is
always the private one.

## Local servers

| Server | Started by | Answers |
| --- | --- | --- |
| Site preview (`serve`) | `webette serve`, the app's Test button | this machine only (`127.0.0.1`) |
| Control API | `webette api`, the desktop app | this machine only (`127.0.0.1`), local programs only |
| App interface | the desktop app | this machine only (`127.0.0.1`) |

### Sharing a preview on your network

`serve` stays on your machine unless you ask otherwise:

```
webette serve my-site/ --share
```

With `--share`, other devices on the same network (a phone, another computer)
can open the site. webette logs the addresses to use and a warning. Anyone on the network can then read the
preview, including drafts unless you also use `--no-include-drafts`. Only
use it on a network you trust.

Each preview has a temporary `.webette/preview-…/` folder. Its `site/`
can include drafts. Its sibling `model/` stays private. The server refuses
dotfiles, `nginx.conf` and symbolic links. Stop removes the session after
the last render. A crash can leave a session folder in the journal.

The desktop app never shares a preview. Programs driving the control API can
ask for it with `options.share` in `POST /serve`.

### Control API

The control API can build and serve any folder of the machine, so it is kept
out of reach:

- It binds to `127.0.0.1`; there is no option to change that.
- It refuses requests sent by web pages. A browser on the same machine can
  reach `127.0.0.1`, so any site could otherwise post to the API. Requests
  carrying an `Origin` header, or addressed to a host name other than
  `127.0.0.1` / `localhost`, get a `403` with the code `forbidden_caller` and
  a warning in the logs.

The desktop app runs its own API on a port chosen by the system and talks to
it from its main process, never from the web view.

`bun run preview:app --host <address>` is a development tool that puts the app
interface, and through it the control API, on the network. It also shares the
previews it starts. Keep it for networks you trust.

## What webette writes

- The engine writes the output (`_public/`) and journal (`.webette/`) inside
  the site folder. A hidden `.webette-build-…` folder next to the output holds
  the next render. It is cleaned up when the command finishes.
- Build replaces the visitor files only after rendering succeeds. Keep
  your own files elsewhere. The journal holds the working model under
  `build/model/`, an inventory under `build/files.json` and, if requested,
  the example `build/nginx.conf`. Explicitly enabled Apache rules go into
  `.htaccess` in the output. A model-only export uses `export/`.
- The first successful build of an older site moves the old `_model/`
  from the output to `previous-model/` in the journal. Keep this folder
  private. An earlier Test may have included drafts in it.

- Saving site settings writes `webette.settings.json` at the site root
  and a backup in `.webette/settings.previous.json`. Both files stay
  outside the generated pages. Sharing the site folder shares these
  settings too, including the author and URL if you entered them.
- The desktop app keeps its own state (recent folders, language, sound settings) in the
  system's user data folder for `org.webette.desktop`.

`webette.config.ts`, `webette.tool.ts` and plugins are programs: they run with
your rights and can do anything you can. Read them before building a site or a
starter you did not write. The media folders and template assets use
relative destinations inside the output. The live journal passes through a
local, per-launch URL. The console keeps the latest 200 entries in memory.

## What goes into webette.json

The site setting `site.publicModel` defaults to `false`. A cartridge can
turn it on. Check **Settings → Site settings → Site details** to see
the current choice. When it is on, anyone who can open the site can
also download `webette.json`, even if the theme shows no search box.

The file includes the site title and language, listed collections and
entries, their titles, addresses, descriptions, tags and dates, and the
names and addresses of published media. A theme can include plain text
from parts of a page marked with `data-webette-text`. Inspect the file
before publishing, especially if your theme brings material from another
entry onto a page. A caption, tag or filename can itself be personal.

The engine leaves out drafts, unlisted entries and collections, ignored
blocks, working paths, raw block data, settings and plugin state. An
unlisted page still has a public address. Plugins have access to the full
model and control their own output. Turning off this file leaves feeds
and other plugin output in place.

After changing the setting, build and publish again. If you update your
host by copying files, remove the old `webette.json` there as well.

## Open from Git

The desktop app uses your installed Git client. Use repositories you
trust. **Open from Git** creates a new local folder and its Git history.
Git records the address in the checkout. webette keeps the chosen site
folder in Recent folders. Use an HTTPS address without credentials or SSH
with a verified host and a key already available on this computer.

To find sites, webette reads tracked filenames without loading the site's
configuration. If you choose a repository folder with no configuration
at the top, it also looks for sites inside. Reopening an ordinary site
does not check for updates. Git commands use your local Git setup, including
credential helpers and any configured file filters. The console disables
Git hooks and does not request submodules.

**Check for changes** contacts the tracked remote for the branch. This
can download Git objects and refresh the remote-tracking reference, even
if you cancel. Only **Update folder** advances the working files. It
applies to the entire checkout, including sibling sites. Read changes to
settings and plugins before using the updated site. The app does not
commit, push, stash, reset or publish as part of this operation. The
browser preview and control API have no Git commands.

## Optional publishing plugins

The Wayback and Standard.site plugins create local plans and receipts in
`.webette/plugins` (or your chosen journal folder). They can include entry
text and public links. Keep those files with your site, outside the web root.
The Internet Archive and AT Protocol requests require explicit environment
settings described in the [plugin instructions](../websites/documentation/03%20Reference/10%20Write%20a%20plugin/01%20Guide.md). Use these
variables for one command at a time and only with sites you trust. Code
loaded by the build can read environment variables. Neither plugin makes
network requests during a preview or a model export.

## What the desktop app opens outside its window

Two buttons leave the app, and say so when hovered:

- **Website** opens the running preview in your web browser.
- **Folder**, while a preview runs, opens the site folder in the file
  explorer.

The app's main process refuses anything else: only `http` and `https`
addresses go to the browser, and only existing folders go to the file
explorer (never a file, which would launch the program tied to it).

webette has no telemetry or automatic update checks.

**Webette Nightly** stores its own settings and editable tutorials under
`org.webette.desktop.nightly`. A site you open in both apps is the same
folder on disk. Try new builds on a copy.

In Nightly, **Settings → Updates → Check for updates** asks GitHub for
the release files for this operating system and processor. **Download**
requests an update for the installed build. GitHub and its download hosts
see ordinary network information such as your IP address. The app sends
no site files or settings. **Restart and install** replaces Nightly after
the preview stops. The browser preview has no access to the updater.

## Publish

Upload the contents of a fresh build. The engine excludes drafts, local
settings, logs, the working model and server examples. **Unlisted** pages
remain public to anyone with their address. Check the contents of your
assets and anything your plugins write. Site configuration and plugin
hooks run code when building, so only open sites you trust.

**Check changes** takes a snapshot of the last build and verifies it against
the local inventory. It then uses your SSH alias to read version information
from the selected server. The app keeps the snapshot in a private temporary
directory until you cancel, confirm, close the app or let ten minutes pass.
A crash can leave these files in the system temporary folder. **Publish**
sends the reviewed files over SFTP. **Restore** switches back to an
existing version on that server. Neither action runs the site or its plugins.

The app never asks for a password or a private key. It uses OpenSSH
configuration on this computer and never saves the alias in the site.
The HTTP preview has no SSH controls. [Hosting](hosting.md) explains
the server layout, what the manifest contains and which files to keep.

## Starter archives

The app reads the ZIP you choose locally. It shows the label before
asking for a destination. Eject returns to the folder menu without
writing. Create always makes a new directory. It refuses to merge into
an existing folder, even an empty one.

The console reads the [settings](starters.md#site-configuration) as
data. It checks template paths and plugin names without executing the
configuration or importing a plugin. When a cartridge includes plugins,
the console shows their names and asks whether you trust the entire
cartridge. The decision applies to this insertion only. The app compares
the ZIP with the one it showed you before creating the folder. A change
to any file means you need to open and review the ZIP again.

This check cannot verify the author's identity or what the code does.
Open sites only from sources you trust. A preview or build runs the
configuration and plugins with your account's permissions. Templates
can include HTML and browser scripts. Extracting a ZIP by hand skips
the console's review. The same code runs when you build the folder.

The site guide reads local Markdown files in `_guide` as text. It loads
no links, scripts or images. These pages stay out of the generated site.

The [visual novel](../starters/game) sends the whole story to the reader,
including unseen choices and endings. The source locations and map only
appear in Test. The reader keeps progress and preferences in browser
storage on the current device. Clearing site data removes those saves.
