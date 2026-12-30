# webette

**Your folders already know what your website wants to be.**

[Download Nightly](https://github.com/ArtwoXYZ/webette/releases/tag/nightly) · [Manual](docs/README.md) · [Lire en français](README.fr.md)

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

## Open your own site

- **On this computer** — Choose **Folder → Choose a folder…** and select
  the folder that holds your site.
- **In Git** — With [Git](https://git-scm.com/downloads) installed, choose
  **Folder → Open from Git…**. Paste an HTTPS or SSH clone address, choose
  where to keep the copy and select a site. You can reopen it offline from
  **Recent folders**.
- **On another computer** — Once you’ve sent your edits from your Git
  client, use **Folder → Git repository → Check for changes** here.
  Review the files before updating. This affects the whole checkout,
  including its other sites. [How Git works in webette](websites/documentation/04%20Cookbook/06%20Open%20from%20Git/01%20Guide.md).

**Build** writes the finished pages to `_public/`. **Host** prepares
[a copy for visitors](websites/documentation/04%20Cookbook/05%20Publish%20a%20folder/01%20Guide.md)
or [publishes via SFTP](docs/hosting.md). Git updates and publishing are
separate actions.

## Make something of your own

Pick a starter. Each is a small working site with a first edit to try.
In the console choose **Folder → Insert a cartridge…** and select its ZIP.
Press the cartridge, name your new folder and choose where to save it.
You can also unzip it yourself and open the resulting folder.

| Start with | First thing to try |
| --- | --- |
| [Blog](starters/blog) | Write a post in a plain text file. |
| [Portfolio](starters/portfolio) | Add a project and its pictures. |
| [Image feed](starters/feed) | Pin a photo to the wall. |
| [Guide](starters/guide) | Add a chapter. |
| [Game](starters/game) | Follow the paths to three endings. |
| [Carnet de voyage](starters/carnet) | Finish a draft postcard in the French travel journal. |

For the portfolio in the webette.org demo, [download Mica](https://github.com/ArtwoXYZ/webette/releases/download/nightly/mica-projet.zip).
It includes four local plugins that run on your computer. Extract this ZIP
and open **Mica** with **Folder → Choose a folder…**. Follow the
[first exercise](starters/mica/_guide/en/01%20The%20first%20poster.md)
to change the cover and background together.

[Download the starters and plugins](websites/documentation/01%20Concept/04%20Learn%20more/01%20Guide.md)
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

Read [the manual](docs/README.md) or explore
[the home page](websites/webette.org). The home page,
[the catalogue](websites/hub.webette.org) and
[the documentation](websites/documentation) are webette folders too.

## Run from source

The project lives on [Tangled](https://tangled.org/artwo.xyz/webette).
The [GitHub mirror](https://github.com/ArtwoXYZ/webette) builds the desktop
app and hosts the downloads. Use the development branch and [Bun](https://bun.sh/)
to try the source.

```sh
git clone --branch dev https://tangled.org/artwo.xyz/webette
cd webette
bun install --frozen-lockfile
bun run serve:tutorial
```

Open the address in the terminal. Press `Ctrl+C` to stop. Run
`bun run dev:app` in a desktop session to launch the console.
See [Contributing](CONTRIBUTING.md) for checks and pull requests.

## A spider with a cap

Bebette has eight legs and a strong opinion on folder hierarchies.
[Artwo](https://bsky.app/profile/artwo.xyz) drew her, built the first
engine and [writes about how webette is made](websites/webette.org/how%20webette%20is%20made).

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
