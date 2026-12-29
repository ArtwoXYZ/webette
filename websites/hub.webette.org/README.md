# webette hub

The source of the starter and plugin catalogue. Build it like any other
site folder with webette. The HTML, previews, fonts and downloads live
on the same server. Nothing needs a database.

Run these commands from the repository root.

```sh
bun run package:hub
bun run check:sites
bun run packages/engine/src/cli.ts build websites/hub.webette.org
```

The first command refreshes ZIPs and screenshots from the plugin and
starter folders. The second runs a clean build from each downloadable
starter and checks that every ZIP served by the hub is the same file.
The last command leaves a local build in `_public`.

To add a starter, follow the [format](../../docs/starters.md), register
its folder name in [the packager](../../scripts/package-hub.ts), and
write a matching entry in `01 Starters` and `fr/01 Starters`. Use the same
folder name in both languages and localise the title in `name.webt`.
The one-line summary goes in `description.webt` and the first edit goes
in a Markdown block. Use a plain text block to describe the screenshot.
For plugins, put a short example in that text block instead.

The language switch takes readers to the same entry in the other language.
Both pages point to the same ZIP. The catalogue works without JavaScript.

The hub uses Artwo’s webette artwork, fonts and palette from webette.org.
The sample sites credit their photographs in their READMEs and colophons.
