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
write a matching entry in `01 Starters`. Use the same slug in both places.
The one-line summary goes in `description.webt`, and the first edit
goes in a Markdown block. A plugin entry also includes a short example
in a plain text block.

The hub uses Artwo’s webette artwork, fonts and palette from webette.org.
The sample sites credit their photographs in their READMEs and colophons.
