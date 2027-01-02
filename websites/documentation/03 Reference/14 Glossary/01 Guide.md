# webette glossary

A dotted underline in the manual links a term to its definition. Use your browser’s Back button to pick up where you left off.

## Site content

### webette

A tool that reads a site’s folders and builds HTML pages. The [webette console](#console) and [CLI](#cli) use the same [engine](#engine). Once the pages are online, visitors can read them without installing webette.

### Site folder

The folder that holds everything you need to rebuild your site. In the course it’s `my-site`. It contains `webette.config.ts`, your content and the theme. [Find the folder to keep](/concept/build-and-test/#which-folder-should-i-keep).

### Collection

A folder that groups entries. It can also contain other collections. You choose the folder name. In the course, `My collection` holds the entry `01 My entry`. [See the sample folders](/concept/start/#how-webette-reads-your-folders).

### Entry

A set of blocks in one folder. An entry can belong to a collection or [sit directly in the site folder](/concept/everything-is-a-folder/#create-my-page). A blog post or a portfolio project can each be an entry.

### Block

One of the parts you put together to make an entry or add content to an index. A `01 Text.md` file and a `02 Photo.jpg` image give you two blocks. All the paragraphs and headings in the text belong to the first block. [Follow a block into the HTML](/concept/the-webette-model/#follow-a-block).

### Index

An overview of a site or a collection. By default, webette creates these indexes automatically. Use an `index` folder to [add blocks of your own](/features/navigation-and-indexes/#introduce-a-collection).

### Page

What opens at an address in a browser. A page can show an entry or an index. In the first site, [one entry and two indexes](/developers/first-site/#one-entry-and-two-indexes) produce three HTML pages.

### Markdown

A way to format plain text with familiar punctuation. Write `**three pots**` in `01 Text.md` to display **three pots**. [Write a text block](/features/augmented-markdown/#write-text).

### .webt file

A file that gives webette an instruction. [Each .webt file](/reference/webette-files/) has a specific role. For example, [`name.webt`](/features/names-and-descriptions/#change-the-title) sets the title to display. Other files such as [`draft.webt`](/features/draft-ignore-and-unlisted/#keep-a-draft) take effect just by being there.

### Draft

An entry you can preview with **Test** that webette leaves out when you press **Build**. [Put `draft.webt` in the entry](/features/draft-ignore-and-unlisted/#keep-a-draft). A cartridge can still include its files.

### Unlisted

An unlisted entry keeps its public page. Its link disappears from automatic listings. [See how `unlisted.webt` works](/features/draft-ignore-and-unlisted/#share-a-page-by-address) on an entry or a collection.

### Tag

A label for finding entries about the same subject. For example, two entries in different collections can both have the tag `seedlings`. [Tag an entry](/features/tags-and-dates/#tag-an-entry).

## Names and addresses

### Path

The location of a file or folder. In the course, read `My collection/01 My entry/01 Text.md` starting in the site folder. [Tell two blocks with the same name apart](/concept/everything-is-a-folder/#two-blocks-with-the-same-name).

### Slug

The short form of a name used in an address. For `01 My entry`, webette produces `my-entry`. [See how slugs work](/reference/names-and-addresses/#how-slugs-work).

### Route

The public path from the top of a site. The route for **My entry** is `/my-collection/my-entry/`. Use the [`route` field](/reference/names-and-addresses/#which-field-to-use) to write a link in a template.

## Themes and templates

### Theme

The files that give a site its look. The course theme keeps its templates, CSS and other assets under `_templates`. [Edit a theme](/features/templates-and-layouts/#find-the-right-template).

### Template

A file that describes how to display data. For example, `entry.hbs` tells webette where to put the title and blocks of each entry. [Read a line of a template](/developers/first-site/#read-a-line-of-handlebars).

### Handlebars

The language of `.hbs` templates. It interprets expressions inside braces such as `{{site.title}}`. [Read Handlebars expressions](/reference/handlebars/).

### Context

The data available at a particular point.

In a [template](/reference/template-context/#shared-context), the loop `{{#each entries}}` takes a list. Inside it, `this` refers to a single entry.

In a [plugin hook](/concept/the-webette-model/#from-a-plugin-to-the-page), the `ctx` object describes the current build.

### Helper

A function you call in a template. Handlebars provides `each` to loop over a list. webette adds [`displayName`](/reference/template-helpers/#names-and-values) to get a title.

### Wrapper

The template around the content of each page. In the [course wrapper](/developers/first-site/#write-the-shared-html), the home link stays in place when the contents of `<main>` change.

### Layout

The template that arranges the content of one kind of page. In our theme, `index.hbs` displays indexes and `entry.hbs` displays an entry. The configuration [matches layouts to pages](/reference/template-context/#layout-selection).

### Partial

A template you can insert into another one. For example, `{{> blocks}}` inserts `partial/blocks.hbs` in both places where the course theme displays blocks.

webette also registers layouts as partials. That’s how the wrapper can [insert the layout chosen for the page](/reference/handlebars/#select-the-partial-for-the-page).

### Asset

A file a theme needs, such as a font, an image or a style sheet. In the course, `{{asset 'style.css'}}` gives the address `/assets/style.css`. [Configure asset paths](/reference/site-configuration/#templates-and-assets).

A collection can also have **its own assets**. For example, put its cover photo in the collection’s `_assets` folder. The theme can [find it in `collection.assets`](/features/collection-assets/#prepare-the-folder).

## On your computer and online

### Console

The **webette console** is the desktop app where you open a site to preview, build or publish it. You type CLI commands in a terminal. [Open a site in the app](/features/console/#open-a-site).

### Engine

The part of webette that reads the site folder, prepares the data and generates files. The app and the [command line](/reference/command-line/) share the same engine.

### CLI

Short for command-line interface. From a terminal, [`serve`](/reference/command-line/#start-a-preview) starts a preview just like the **Test** button on the app.

### Site configuration

The settings for a particular site. The author writes them in [`webette.config.ts`](/reference/site-configuration/#minimal-file). The app saves [your choices](/reference/site-settings/#where-are-my-choices-saved) in `webette.settings.json`.

### Preview

The version of the site you open on your computer with **Test**. You can [read a draft](/concept/build-and-test/#preview-a-draft) there before publishing it.

### Build

The process of generating site files. In the course, **Build** writes the result to `_public`. [Check the result](/concept/build-and-test/#check-the-generated-files).

### Publishing

Making a site available online. After a build, [upload the contents of `_public`](/cookbook/publish-a-folder/#upload-to-a-web-host) to your host or use the [**Publish** button](/cookbook/publish-a-folder/#publish-via-sftp) to send them over SFTP.

### SFTP

A protocol for transferring files over SSH. The app uses it to [publish to a server you’ve set up](/cookbook/publish-a-folder/#publish-via-sftp).

## Plugins and cartridges

### Data model

The collections, entries, indexes and blocks webette gathers to build your pages. After **Build**, you can [inspect the model](/reference/model-and-history/#find-entries-and-indexes) in `.webette/build/model`.

### Public model

The site data webette gathers for plugins and themes, such as titles, tags and media names. When you [enable sharing](/reference/site-settings/#search-and-filters), visitors can read this data in [`webette.json`](/reference/model-and-history/#the-public-model).

### Plugin

A code module that adds a feature to webette. The [course plugin](/developers/plugin/#calculate-reading-time) calculates the reading time for each entry.

### Hook

A function in a plugin that webette calls at a particular point in the build. For example, [`transformEntry`](/reference/write-a-plugin/#transformentry) lets you add a field to an entry before the template reads it.

### Cartridge

A complete site distributed as a ZIP file. It includes the content, theme, configuration and any plugins the site needs. [Open a cartridge](/concept/learn-more/#insert-the-zip) or [create your own](/developers/cartridge/#prepare-the-folder).

### Manifest

The `_starter/manifest.json` file that describes a cartridge for the app. It specifies the name, label and any plugins included. [Read the manifest fields](/reference/cartridge-format/#manifest).
