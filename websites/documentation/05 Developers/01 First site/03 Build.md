## Install the engine

Your site files are ready. Now you’ll use the webette [engine](/reference/glossary/#engine) to turn them into HTML pages.

Install [Git](https://git-scm.com/install/) and [Bun](https://bun.sh/docs/installation). Open a terminal where you want to download webette, outside your site folder. Run these commands in order.

```sh
git clone https://tangled.org/artwo.xyz/webette
cd webette
bun install --frozen-lockfile
bun run packages/engine/src/cli.ts --version
```

The first command downloads the engine into a folder called `webette`. The last one prints its version. Keep the terminal open in `webette` for the rest of the course.

## Run a build

<details>
  <summary>Check the locations of the eight files in my-site</summary>

```text
my-site/
├── index/
│   └── 01 Welcome.md
├── My collection/
│   └── 01 My entry/
│       └── 01 Text.md
├── _templates/
│   ├── layout/
│   │   ├── entry.hbs
│   │   ├── index.hbs
│   │   ├── not-found.hbs
│   │   └── access-forbidden.hbs
│   └── wrapper/
│       └── wrapper.hbs
└── webette.config.ts
```

</details>

The [`build` command](/reference/command-line/#build-the-site) takes the path to your site. In the examples, replace `/path/to/my-site` with the path to the folder containing your `webette.config.ts` file. Keep the quotes around paths with spaces.

```sh
bun run packages/engine/src/cli.ts build "/path/to/my-site"
```

Open `my-site`. webette has created a folder called `_public` with the three pages of the site and an error page, `404.html`.

| Inside `_public` | Page | Layout |
| --- | --- | --- |
| `index.html` | Home | `index.hbs` |
| `my-collection/index.html` | My collection | `index.hbs` |
| `my-collection/my-entry/index.html` | My entry | `entry.hbs` |

> [!CHECK]
> If the build fails, check [your working directory](/reference/command-line/#choose-the-folder) and [the five template paths](/features/troubleshooting/#a-template-is-missing).

## Browse the site

In the same terminal, start the preview using the same path.

```sh
bun run packages/engine/src/cli.ts serve "/path/to/my-site" --port 0
```

1. Open the address printed in the terminal. You’ll see “Welcome to my site.” below the title **My site**.
2. Follow **My collection** to see its list of entries.
3. Follow **My entry**. You’ll find the two paragraphs and the heading you wrote. The words “three pots” appear in bold in the last paragraph.

Press **Ctrl+C** to stop the preview. In the [next lesson](/concept/the-webette-model/), you’ll follow the text in `01 Text.md` into the HTML page.
