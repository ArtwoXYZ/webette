# webette vision and development principles

Your folders already know what your website wants to be.

## 1. General principle

webette turns a folder into a static website. People can edit the site by arranging folders, writing text and moving files with the tools they already use. The desktop app and command line both work from those files. A site has no required hosted account or database.

## 2. A site folder

```text
My journal/
  webette.config.ts
  _templates/
    wrapper/
    layout/
    partial/
  index/
    01 Welcome.md
  About/
    01 Hello.txt
  Posts/
    01 First light/
      01 Story.md
      02 The pier.jpg
```

A starter supplies the configuration, templates and sample content. Open it in the console and choose **Test**. To try the blog starter from a checkout, run `bun run packages/engine/src/cli.ts serve starters/blog`.

## 3. Collections and entries

A folder of content files is an entry. It can sit at the top level, like About, or in a collection, like First light. Collections can contain other collections. Folders inside entries become groups of blocks. Names such as Posts or About are up to the author.

By default, numeric prefixes order the items and disappear from the title. Authors can choose other sorting rules. See the [glossary](glossary.md) and [decisions](decisions.md) for precise terms.

## 4. Configuration

The site configuration describes metadata, layout choices and plugins. The folders determine which pages exist. Keep settings visible in the site folder. The console stores overrides in `webette.settings.json` and preserves the author's `webette.config.ts`.

See [Site configuration](../websites/documentation/03%20Reference/04%20Site%20configuration/01%20Guide.md) and [Site settings](../websites/documentation/03%20Reference/03%20Site%20settings/01%20Guide.md).

## 5. Templates

Keep the hierarchy simple. A wrapper holds the document, layouts choose what appears on each type of page, and partials compose shared elements such as a header or footer. Each site can bring its own design in `_templates`.

## 6. Starters

A starter is a complete project folder with a preconfigured site and sample content. A ZIP can be opened as a cartridge or extracted by hand. Keep distribution separate from the engine so that authors can share ordinary folders. See [Starters](starters.md).

## 7. Plugins

- Plugins are optional.
- The configuration file may reference plugins, but the core should never require them.
- A plugin may extend:

  - content blocks
  - text enrichment
  - extra functionality (comments, reactions, etc.)

- The core must remain independent and minimal.

---

## 8. Generic blocks and plugins

webette uses a single generic type, `unclassified`, for any file that is not recognized as a core content type (markdown, image, audio, video, folder).

Plugins can:

- inspect `unclassified` blocks,
- read their content (for example, JSON, YAML, CSV),
- and attach semantic metadata or structured content.

Examples of what plugins might do:

- mark `.json` and `.yaml` files as `meta.kind = "data"` and expose a parsed object;
- mark `.csv` files as `meta.kind = "table"` and expose a list of rows;
- recognize `.pdf` files and extract their text.

This design keeps the core small and lets advanced behavior live in plugins.

---

## 9. Command line

Keep the command line small. Run `bun run packages/engine/src/cli.ts help` from the repository root for current commands and options. See [Command line](../websites/documentation/03%20Reference/01%20Command%20line/01%20Guide.md).

## 10. Development Philosophy

- **Filesystem-first:** the disk is the single source of truth.
- **No hidden conventions:** all behavior must be explicit.
- **Simplicity first:** no magic, no unnecessary abstraction.
- **Extensible** through templates and plugins, never through opaque internal logic.
- **Portable:** a site must function simply by being moved or unzipped.
- **Predictable:** all collections follow the same rules unless configured otherwise.
