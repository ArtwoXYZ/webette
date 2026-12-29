# webette

**Your folders already know what your website wants to be.**

Put a photo and a text file in a folder called `02 Reception room`.
A page called **Reception room** appears next to **Hotel lobby**.
Change the number to move the page. Add `draft.webt` to keep it for later.

![Two folders in Notes become two illustrated pages on a website, with Bebette between the windows.](.tangled/assets/desk.png)

webette is for people who want a little place of their own on the web.
Give each project in your portfolio a folder, or make one per blog post.
The editor is your file explorer. Your writing, pictures and templates
live together on your computer. Copy the folder and you have the whole project.

## Take it for a spin

The desktop app is in alpha. [Download Webette Nightly](https://github.com/ArtwoXYZ/webette/releases/tag/nightly)
for Mac (Apple Silicon), Windows (x64) or Linux (x64). Open **Folder → Tutorial**
to try it out. **Folder → Previous tutorial** reopens any earlier exercises
you worked on. Use a copy when trying your own site. In **Settings → Updates**,
you can check for a new edition, download it and restart when you’re ready.

To try the tutorial from [`dev` on Tangled](https://tangled.org/artwo.xyz/webette/tree/dev)
with [Bun](https://bun.sh/), run these commands.

```sh
git clone --branch dev https://tangled.org/artwo.xyz/webette
cd webette
bun install --frozen-lockfile
bun run serve:tutorial
```

Open the address printed in the terminal and choose **Let’s go!**.
Replace “Bebette” with your name in
[01 Hello.md](packages/app/tutorial/01%20Playground/01%20Change%20a%20word/01%20Hello.md).
Save the file to see your name on the page. Press `Ctrl+C` in the terminal
when you are done.

For the desktop console, run `bun run dev:app` in a desktop session.
Choose **Folder**, open the tutorial or a site folder, press **Test**,
then **Website**. **Build** writes the finished pages to `_public/`.
**Host → Prepare a copy…** creates a folder you can upload to
[any static host](websites/documentation/04%20Cookbook/05%20Publish%20a%20folder/01%20Guide.md).
The desktop app can also [publish and restore versions over SFTP](docs/hosting.md)
on a server prepared for webette.

Menus open over the console. Use the mouse or the arrow keys and Enter.
Escape goes back one screen. **Settings → Activity log** shows what
changed while you worked. Filter the log to find a warning or the file
and line to check when a template breaks.

In **Settings → Music**, choose the console theme, Artwo’s lo-fi mix or
no music. The volume slider changes the music. **Mute** turns off all
sounds, including button clicks.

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

## A spider with a cap

Bebette has eight legs and a strong opinion on folder hierarchies.
[Artwo](https://bsky.app/profile/artwo.xyz) drew her, built the first
engine and [writes about how webette is made](websites/webette.org/how%20webette%20is%20made).

[Issues and pull requests](CONTRIBUTING.md) live on Tangled. Work starts
on `dev`. See the [changelog](CHANGELOG.md) for recent changes and the
[release guide](docs/versioning.md) for desktop builds.

The [source code](LICENSE) is under Apache 2.0. The documentation and
artwork are under [CC BY 4.0](LICENSES/CC-BY-4.0.txt) unless otherwise
credited. The [hotel lobby](https://commons.wikimedia.org/wiki/File:Imperial_Hotel_Interior_Lobby.jpg)
comes from the National Gallery of Art Library, recoloured by Artwo under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The
[reception room](https://commons.wikimedia.org/wiki/File:Rissh%C5%8D_K%C5%8Dsei_Kai_Temple_-_Reception_Room.jpg)
is in the public domain. See [licensing](LICENSING.md) and
[trademarks](TRADEMARKS.md).
