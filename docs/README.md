# webette documentation

Your folders already know what your website wants to be.

Read the manual in [English](https://doc.webette.org/) or
[French](https://doc.webette.org/fr/). The two courses use the same small
site. Open the ready-made cartridge to work with the content or start from
an empty folder to see how the engine builds it.

## Learn by building one site

| In the console | From source |
| --- | --- |
| [Collections, entries and blocks](https://doc.webette.org/concept/start/) | [Build a site from scratch](https://doc.webette.org/developers/first-site/) |
| [Create a top-level entry](https://doc.webette.org/concept/everything-is-a-folder/) | [Follow a file into the HTML](https://doc.webette.org/concept/the-webette-model/) |
| [Add an entry to a collection](https://doc.webette.org/cookbook/write-a-first-post/) | [Add a menu and a stylesheet](https://doc.webette.org/developers/templates/) |
| [Preview a draft and build the site](https://doc.webette.org/concept/build-and-test/) | [Write a reading time plugin](https://doc.webette.org/developers/plugin/) |
| [Publish the site](https://doc.webette.org/cookbook/publish-a-folder/) | [Package the site as a cartridge](https://doc.webette.org/developers/cartridge/) |

## Find an answer

- [Task guides](https://doc.webette.org/features/) cover content, media, Git, hosting and troubleshooting.
- [Worked examples](https://doc.webette.org/cookbook/) include a portfolio, a visual novel and a feed.
- [Reference](https://doc.webette.org/reference/) covers the console, CLI, configuration, templates, [plugin hooks](https://doc.webette.org/reference/write-a-plugin/#hook-order) and [cartridge format](https://doc.webette.org/reference/cartridge-format/).

## Edit the manual

The [manual](../websites/documentation) is a webette site. Each entry
has an English folder and the same path under [fr](../websites/documentation/fr).
Edit both editions together. Keep the public path when moving an entry
in the [contents](../websites/documentation/_templates/assets/js/directory.js).
The [language plugin](../websites/documentation/_plugins/languages/README.md)
explains headings, cross-references, the search index and lesson downloads.

In the desktop app, open `websites/documentation` and choose **Test → Website**.
From a terminal, run the following command at the repository root and open
the printed address.

```sh
bun run packages/engine/src/cli.ts serve websites/documentation --port 0
```

Run `bun run package:manual` when the course files change. Commit the
[downloads](../websites/documentation/_templates/assets/downloads) with
the lessons. `bun test scripts/documentation.test.ts` follows the examples
in both languages. `bun run check:sites` checks links, translations, search
and downloads in the generated sites.

## For contributors

- [Vision and development principles](project-vision.md), [glossary](glossary.md) and [decisions](decisions.md)
- [Repository map](codemap.md), [build pipeline and hooks](build-pipeline-and-hooks.md) and [Markdown internals](architecture-markdown.md)
- [Local control API](local-api.md) and [what webette opens and writes](privacy.md)
- [Publishing a copy and preparing an SFTP server](hosting.md)
- [Publishing webette.org, the catalogue and the manual](websites.md)
- [Starter distribution](starters.md), [console artwork](console-art.md) and [visual language](visual-language.md)
- [Contributing](../CONTRIBUTING.md), [commit scopes](commit-scopes.md) and [releases](versioning.md)
