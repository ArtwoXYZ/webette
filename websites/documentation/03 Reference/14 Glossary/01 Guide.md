# webette glossary

## Site content

### webette

Static site generator that builds websites from folders. The [console](#console) and [CLI](#cli) share the same [engine](#engine).

### Site folder

Folder containing the [site content](/features/site-folders/), theme and `webette.config.ts` configuration file.

### Collection

Folder grouping [entries](#entry). A collection can contain other collections.

### Entry

Group of [blocks](#block) in a folder. An entry can belong to a collection or sit directly in the site folder.

### Block

Part of an entry or index. A `.md` file is one text block even if it contains several paragraphs. An [image](/features/images/) is another block.

### Index

Home page of a site or landing page of a collection. The [`index` folder](/features/navigation-and-indexes/) holds its blocks.

### Page

What the browser displays at a given URL. A page may show a single entry, several entries or an index.

### Markdown

[Text formatting syntax](/features/augmented-markdown/). `**bold**` renders as **bold**.

### .webt file

File whose [name determines its role](/reference/webette-files/). `name.webt` sets a title. The presence of `draft.webt` marks a draft.

### Draft

Entry marked with [`draft.webt`](/reference/webette-files/#draft-webt), visible in **Test** and excluded from the built site.

### Unlisted

An entry or collection marked with [`unlisted.webt`](/reference/webette-files/#unlisted-webt) is omitted from automatic lists. Each [entry is still accessible by URL](/features/draft-ignore-and-unlisted/#share-a-page-by-address). An unlisted collection shows the access denied page at its index URL.

### Tag

[Keyword](/features/tags-and-dates/) grouping entries by subject across collections.

## Names and addresses

### Path

Location of a file or folder. `Info/01 Hours/01 Text.md` starts at the site folder.

### Slug

[Form of a name](/reference/names-and-addresses/#how-slugs-work) used in a URL. `01 Hours` becomes `hours`.

### Route

Path to a page or media file from the site root, such as `/info/hours/`. On an entry page, [`{{entry.route}}`](/reference/handlebars/) gives this path.

## Themes and templates

### Theme

Files that define how the site looks, including [templates](/features/templates-and-layouts/), styles and fonts.

### Template

A `.hbs` file that describes how to render site data as HTML.

### Handlebars

[Template language](/reference/handlebars/). Expressions go inside braces, as in `{{site.title}}`.

### Context

Data available to a [template](/reference/template-context/) or [hook](/reference/write-a-plugin/). In `{{#each entries}}`, `this` refers to the current entry.

### Helper

Function called from a template. [`{{displayName entry}}`](/reference/template-helpers/) returns the entry’s display title.

### Wrapper

[Template shared across pages](/reference/template-context/#wrapper). It provides the HTML structure and includes the page layout.

### Layout

Template arranging the content of a page. The [configuration](/reference/template-context/#layout-selection) maps page types to layouts.

### Partial

Template included in another template. `{{> blocks}}` calls `partial/blocks.hbs`. webette also registers layouts as partials.

### Asset

Resource used by the site. A font can belong to the [theme](/themes/theme-assets/), a cover image to a [collection](/features/collection-assets/).

## On your computer and online

### Console

[webette desktop app](/features/console/) for opening, previewing, building and publishing a site.

### Engine

Part of webette that reads folders, prepares data and builds the website files.

### CLI

[Command-line interface](/reference/command-line/) for running the engine in a terminal.

### Site configuration

Settings for one site. [`webette.config.ts`](/reference/site-configuration/) sets the initial values. The console saves your choices in [`webette.settings.json`](/reference/site-settings/).

### Preview

Temporary version of the site that updates on save. **Test** preserves the last build.

### Build

Generation of the website files. [**Build**](/cookbook/publishing/) writes them to `_public` by default.

### Publishing

Uploading the files from the last build, [manually or with **Publish**](/cookbook/publishing/).

### SFTP

File transfer protocol over SSH that the console uses to [publish the site](/cookbook/publishing/#publish-via-sftp).

## Plugins and cartridges

### Data model

Collections, entries, indexes and blocks that webette uses to build the site. The [local model](/reference/model-and-history/) is saved in `.webette/build/model`.

### Public model

Listed page data available to plugins, including titles, tags and media names. Enabling sharing makes this data available to visitors in [`webette.json`](/reference/model-and-history/#the-public-model).

### Plugin

[Module](/features/plugins/) that adds a feature to webette, such as generating an RSS feed.

### Hook

Plugin function that webette calls at a [specific stage of the build](/reference/write-a-plugin/#hook-order).

### Cartridge

[ZIP file](/reference/cartridge-format/) containing a complete site with its theme, configuration and any plugins. The console creates an editable copy from the cartridge.

### Manifest

The [`_starter/manifest.json` file](/reference/cartridge-format/#manifest) describing the cartridge, its label and any plugins it includes.
