# webette

**Your folders already know what your website wants to be.**

[Download Nightly](https://github.com/ArtwoXYZ/webette/releases/tag/nightly) · [Website](https://webette.org/) · [Catalogue](https://hub.webette.org/) · [Manual](https://doc.webette.org/) · [French README](README.fr.md)

Put a photo and a text file in a folder called `02 Reception room`.
A page called **Reception room** appears next to **Hotel lobby**.
Change the number to move the page. Add `draft.webt` to keep it for later.

![Two folders in Notes become two illustrated pages on a website, with Bebette between the windows.](.tangled/assets/desk.png)

webette turns a folder into a static website. Give each project in your
portfolio a folder, or make one per blog post. Your writing, pictures and
templates live together on your computer. Copy the folder and you have the
whole site.

## Try the desktop app

[Webette Nightly](https://github.com/ArtwoXYZ/webette/releases/tag/nightly) is
the test edition for Mac (Apple Silicon), Windows x64 and Linux x64.
It has its own settings and keeps a separate Playground in each language.

1. Choose **Folder → Tutorial**. Press **Test**, then **Website**.
2. Choose **Let’s go!** in the browser. Back in the console, press **Folder**
   while the preview is running.
3. Open [01 Hello.md](packages/app/tutorial/01%20Playground/01%20Change%20a%20word/01%20Hello.md)
   in a text editor. Replace “Bebette” with your name and save. Look at
   the same page in the browser.

Press **Stop** to end the preview. **Settings → Updates** checks for a new
Nightly when you ask. **Settings → Activity log** helps you find the file
to fix if a page fails to build.

To make a site you can keep, [open the sample cartridge](https://doc.webette.org/concept/start/).
The first course takes you through adding a page, writing an article and
publishing your site.

## Open your own site

- **On this computer** — Choose **Folder → Choose a folder…** and select
  the folder that holds your site.
- **In Git** — With [Git](https://git-scm.com/install/) installed, choose
  **Folder → Open from Git…**. Paste an HTTPS or SSH clone address, choose
  where to keep the copy and select a site. You can reopen it offline from
  **Recent folders**.
- **On another computer** — Once you’ve sent your edits from your Git
  client, use **Folder → Git repository → Check for changes** here.
  Review the files before updating. This affects the whole checkout,
  including its other sites. [How Git works in webette](https://doc.webette.org/cookbook/open-from-git/).

**Test** keeps the live preview and drafts separate. Press **Stop**, then
**Build**. Upload everything inside `_public/` with your host's tool or
choose [**Publish → Publish via SFTP…**](docs/hosting.md) to review and
send that build. Updating a Git repository leaves the live site alone.

## Make something of your own

Pick a starter. Each is a small working site with a first edit to try.
In the console choose **Folder → Insert a cartridge…** and select its ZIP.
Press the cartridge. If it includes plugins, review the list and decide
whether you trust the whole cartridge. Name a new folder and choose where to save it.
You can also unzip it yourself and open the resulting folder.

| Start with | First thing to try |
| --- | --- |
| [Blog](starters/blog) | Write a post in a plain text file. |
| [Portfolio](starters/portfolio) | Add a project and its pictures. |
| [Image feed](starters/feed) | Pin a photo to the wall. |
| [Guide](starters/guide) | Add a chapter. |
| [Visual novel](starters/game) | Write a scene and give the reader a choice. |
| [Carnet de voyage](starters/carnet) | Finish a draft postcard in the French travel journal. |

[Explore Mica](https://hub.webette.org/assets/portfolio/) before you
[download the Portfolio cartridge](https://hub.webette.org/starters/portfolio/).
The arrow keys move between projects, then between pictures when you
enlarge one. In Webette Nightly, **Settings → Site guide** shows how to
change the cover and background, add a film and use your own logo.

[Play The Night Line](https://hub.webette.org/assets/game/) in English or French.
Each scene in the [cartridge](https://hub.webette.org/starters/game/) has a folder.
In **Test**, press **M** in the game to see how the scenes connect and find
the current line in your files. [Write a scene](https://doc.webette.org/cookbook/write-a-visual-novel/).

[Download the starters and plugins](https://hub.webette.org/)
or [look through their source](plugins). Open site folders and install
plugins from people you trust. Templates and plugins can run local code.
See [privacy and sharing](docs/privacy.md).

## How a folder becomes a page

```text
my-site/
├── webette.config.ts
├── Notes/
│   ├── 01 Hotel lobby/
│   │   └── 01 Story.md
│   └── 02 Reception room/
│       ├── 01 Photo.jpg
│       └── 02 Story.txt
└── _templates/
```

**Notes** is a collection. Each folder inside is an entry.
Each file in an entry is a block. The numbers put the photo above the
story. A template decides how those blocks look on the page.

The [developer course](https://doc.webette.org/developers/) starts with an
empty folder. Build a theme, [write a plugin](https://doc.webette.org/developers/plugin/)
and [share the complete site as a cartridge](https://doc.webette.org/developers/cartridge/).

webette also builds [the home page](websites/webette.org),
[the catalogue](websites/hub.webette.org) and
[the documentation](websites/documentation). Each is a site folder you can open.

## Run from source

The project lives on [Tangled](https://tangled.org/artwo.xyz/webette).
The [GitHub mirror](https://github.com/ArtwoXYZ/webette) builds the desktop
app and hosts the downloads. Both repositories open on `main`. Use
[Bun](https://bun.sh/) to run the project from source.

```sh
git clone https://tangled.org/artwo.xyz/webette
cd webette
bun install --frozen-lockfile
bun run serve:tutorial
```

Open the address in the terminal. Press `Ctrl+C` to stop. Run
`bun run dev:app` in a desktop session to launch the console.
To open the project sites in the console, choose **Folder → Open from Git…**
and paste the same address. Leave **Branch** empty, then choose **websites**.
[Publish a site](docs/websites.md) directly from a reviewed commit on
`main`. [Contributions](CONTRIBUTING.md) target `dev`.

## A spider with a cap

Bebette has eight legs and a strong opinion on folder hierarchies.
[Artwo](https://bsky.app/profile/artwo.xyz) drew her, built the first
engine and [writes about how webette is made](https://webette.org/how-webette-is-made/).

[Report a problem](https://tangled.org/artwo.xyz/webette/issues) on Tangled.
See the [changelog](CHANGELOG.md) for recent changes and the
[release guide](docs/versioning.md) for desktop builds.

The [source code](LICENSE) is under Apache 2.0. The documentation and
artwork are under [CC BY 4.0](LICENSES/CC-BY-4.0.txt) unless otherwise
credited. The [hotel lobby](https://commons.wikimedia.org/wiki/File:Imperial_Hotel_Interior_Lobby.jpg)
comes from the National Gallery of Art Library, recoloured by Artwo under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The
[reception room](https://commons.wikimedia.org/wiki/File:Rissh%C5%8D_K%C5%8Dsei_Kai_Temple_-_Reception_Room.jpg)
is in the public domain. See [licensing](LICENSING.md) and
[trademarks](TRADEMARKS.md).
