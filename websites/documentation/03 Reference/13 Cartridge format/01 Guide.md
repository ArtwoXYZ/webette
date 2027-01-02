# Cartridge format

A [cartridge](/reference/glossary/#cartridge) is a ZIP with the site files at the top level. You should see `webette.config.ts` as soon as you open the archive.

The [cartridge lesson](/developers/cartridge/) shows how to put the files together. Both ZIPs below are complete examples you can inspect.

> [!WARNING]
> A valid cartridge can contain the files of an entry marked `draft.webt` or `unlisted.webt`. [Prepare a separate folder](/developers/cartridge/#prepare-the-folder) and check everything you copy into it.

## Choose a format

| Version | Manifest and contents |
| --- | --- |
| [Format 1 · ZIP](/assets/downloads/my-site.zip) | `"format": 1`. Omit the `plugins` key. The site uses no plugins. |
| [Format 2 · ZIP](/assets/downloads/my-site-plugin.zip) | `"format": 2` and a nonempty `plugins` array with no duplicates. The app lists the [plugins](/reference/glossary/#plugin) and asks for approval once for the whole project on each insertion. |

Both formats accept a guide and JavaScript for the browser. Format 2 also accepts audio and video files.

Install a [standalone plugin ZIP](/reference/write-a-plugin/#distribute-a-plugin) manually in an existing site.

### Share a site without plugins

The **Guide** cartridge uses format 1. Its theme adds [a search field](/cookbook/search-articles/) with `_templates/assets/search.js`. This script runs in the visitor’s browser and reads the `webette.json` file webette creates at build time.

When sharing a theme that uses the public model, set [`site.publicModel`](/reference/site-configuration/#site-and-collections) to `true` in `webette.config.ts`. Settings saved in `webette.settings.json` stay on your computer.

If your site includes audio or video files and uses no plugins, you can share it in two ways.

- To let someone **edit the site**, share the source folder in [a Git repository](/cookbook/open-from-git/) or a regular archive. Leave drafts, private data, `_public` and `.webette` out of the copy. The recipient extracts the folder, checks its origin and configuration, then uses **Folder → Choose a folder…**.
- To let people **visit the site**, [build and publish the site](/cookbook/publish-a-folder/). Cartridge rules don’t limit the files the engine can publish.

## Manifest

Save the [manifest](/reference/glossary/#manifest) as `_starter/manifest.json` in UTF-8. Its maximum size is 4,096 bytes.

All fields below are required except `plugins`, which depends on the format. Strings must be nonempty and contain no control characters. [Full example](/developers/cartridge/#describe-the-cartridge).

| Field | Value |
| --- | --- |
| `format` | Integer `1` or `2` |
| `id` | Up to 48 characters. Start with `a` to `z`, then use lowercase ASCII letters, numbers or hyphens |
| `name`, `description` | Cartridge name up to 60 characters. Description up to 230 |
| `author`, `license` | Author up to 80 characters. License up to 60 |
| `webette` | Minimum engine version such as `2026.10.0`, up to 20 characters |
| `title`, `lang` | Site title up to 100 characters. Language code such as `en` or `en-GB`, up to 32 |
| `label`, `preview` | Both values must be exactly `_starter/label.png` |
| `plugins` | Format 2 only. Each identifier follows the rules for `id`. |

The PNG label must be at most 1 MiB and 1,600 × 1,200 pixels. The window shows the top center of the image. Use 880 × 580 and put the title in `name`.

Set `webette` to the oldest engine version you’ve tested the cartridge with. In the [`webette` folder](/developers/first-site/#install-the-engine), run `bun run packages/engine/src/cli.ts --version`. Copy the three numbers without the `v`. **Webette Nightly** uses a separate four-part version for the app.

At insertion the app compares these three numbers with its engine version. If a cartridge requires `2026.10.0`, engine `2026.9.0` is too old. Engine `2026.10.0` or newer passes this check.

## Site configuration

When you [create the ZIP](/developers/cartridge/#create-the-zip), webette reads `webette.config.ts` without executing it. In the copy you intend to share, keep `export default` followed by a JSON object. Use double quotes around keys and strings. Choose any indentation and key order. The final semicolon is optional.

If your configuration uses code, replace calculations with their results and remove imports. To change Markdown, [move the transformation into a plugin](/reference/site-configuration/#change-headings-in-a-cartridge) and declare it in format 2.

| Key | What webette checks |
| --- | --- |
| `site.title` and `site.lang` | Values match `title` and `lang` in the manifest. |
| `templates.root` | The theme folder is inside the site. |
| `templates.default` | The five roles `wrapper`, `layout`, `index`, `notFound` and `accessForbidden` point to `.hbs` files in the theme. |
| `templates.custom` | Each [layout assigned to an index or entry](/reference/template-context/#layout-selection) also exists in the theme. |
| `plugins` | Plugin IDs match the manifest in the same order. Each module has a `README.md`. |

Template paths start at `templates.root`. The engine loads [layout](/reference/glossary/#layout) files directly inside `layout/`. Choose their names.

With `"root": "_theme"` and `"layout": "layout/project.hbs"`, include `_theme/layout/project.hbs`. The wrapper can live elsewhere in the theme.

Keep your [site settings](/reference/site-configuration/#templates-and-assets), including image sizes, sorting and `pluginConfig`. Keep browser scripts in the assets folder, separate from plugins.

### Show a sample configuration

If you’ve already written `_starter/manifest.json`, you can use it to get a sample `webette.config.ts`. Run this command from the [`webette` folder](/developers/first-site/#install-the-engine). Replace the path in quotes with the path to the folder containing `_starter`.

```sh
bun run scripts/pack-cartridge.ts "/path/to/my-site-share" --config
```

The `--config` option prints an example in the terminal using the title, language and any plugins from your manifest. The template paths match the sample theme. Adjust them to match your files if you use the example.

This command leaves your configuration untouched. webette checks your actual `webette.config.ts` when you [create the ZIP](/developers/cartridge/#create-the-zip).

### Plugin IDs

- With a list of paths, the filename without `.js` gives the ID. For instance, `_plugins/reading-time/reading-time.js` corresponds to `reading-time`.
- With `"plugins": { "dir": "_plugins" }`, the subfolder name gives the ID. Put one `.js` module in each subfolder and list the IDs alphabetically in the manifest.

The app compares those names with the manifest **without running the modules**. It therefore doesn’t read the exported `pluginId`. At build time, the engine gives that `pluginId` priority. If it’s `duration`, the plugin gets its settings from `pluginConfig.duration` even if the manifest listed `reading-time`.

Use the same ID for the folder, module name, `pluginId` and manifest. If your [regular site uses an `.mjs` module](/reference/write-a-plugin/#load-a-plugin), supply a `.js` version in the cartridge and update the declared path.

## Files to include

These are the required files for the format 1 cartridge **My site**. Each file must have some content. For your own theme, use the paths you set in `webette.config.ts`.

```text
README.md
webette.config.ts
_starter/manifest.json
_starter/label.png
_templates/wrapper/wrapper.hbs
_templates/layout/index.hbs
_templates/layout/entry.hbs
_templates/layout/not-found.hbs
_templates/layout/access-forbidden.hbs
```

- Both formats accept `.md`, `.txt`, `.webt`, `.hbs`, `.css`, `.woff2`, `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.avif` and `.ico`. Browser scripts must end in `.js` and live in the theme folder set by `templates.assets.dir`.
- In format 2, you can also use `.mp4`, `.webm`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a` and `.aac`. Supported SVG files are `_logo/icone.svg`, `_logo/logo.svg` and `_logo/symbole.svg`.
- In each plugin folder under `_plugins`, include the module and its [README](/developers/plugin/#describe-the-plugin). You can also include `LICENSE.txt` and `NOTICE.txt`. Bundle any dependencies into the module before distribution.

### Files to keep on your computer

The [command that creates the ZIP](/developers/cartridge/#create-the-zip) skips `_public`, names that start with a dot such as `.webette`, and names ending in `.log`. If you build your site into a different folder, leave it out of the copy.

The command rejects `webette.settings.json` next to `webette.config.ts`. To share some of your [site settings](/reference/site-settings/#where-are-my-choices-saved), put them in `webette.config.ts` and remove `webette.settings.json` from your copy.

## Site guide

In English, the app looks for Markdown files in `_guide/en`, then `_guide`, then `_guide/fr`. In French the languages are reversed. The first folder to supply pages wins.

Number the pages in reading order. The webette app considers the first 32 visible `.md` files. It has a total allowance of 64 KiB. If a page won’t fit in the remaining space, the app skips it and tries the next one.

For example, after 50 KiB of text, 14 KiB remain. A 16 KiB page gets skipped. The next page can still appear if it’s 8 KiB.

Give each page a `#` title on the first line and some text below it. Without a title the file name supplies the label. [Guide example](/developers/cartridge/#guide-the-first-edit).

## Rejected ZIP

### Missing or empty file

The content check applies to files the cartridge requires. The [`draft.webt` and `unlisted.webt` markers](/reference/webette-files/#draft-webt) can stay empty.

The path starts at the top level of the site. For example, to find `_templates/layout/project.hbs`, open `_templates` in the ZIP and then `layout`.

| Message | How to fix it |
| --- | --- |
| **File missing from the cartridge** | Add the file or correct its path in [the site configuration](#site-configuration). Check the capitalization. |
| **Empty file in the cartridge** | Open the file in the site folder, restore its contents and save it. |

[Rebuild the cartridge](/developers/cartridge/#create-the-zip), choose **Try again** and select the new ZIP.

> [!CHECK]
> If the app asks you to choose a ZIP just after you picked one, [check for updates](/features/console/#update-the-webette-console). Early Nightly builds required the example template names.

### Incomplete plugin header

In the [plugin README](/developers/plugin/#describe-the-plugin), keep `Name`, `Version`, `Author` and `License` together with no blank lines between them.

The webette packaging command checks those four lines. If you use another tool, the cartridge may open but the engine may skip the plugin.

### Other reasons for rejection

1. Check the top level and [required files](#files-to-include). Keep out `_public`, `.webette`, hidden files, symbolic links and dependency folders.
2. Check names. Maximum 96 characters per component, 220 per path, 12 components. Two names differing only in case or the encoding of an accent will clash. Avoid [reserved names](/reference/names-and-addresses/#portable-names).
3. Check the limits of 256 entries including folder records, 16 MiB compressed and 64 MiB uncompressed.
4. Compare the [manifest](#manifest) with the [configuration](#site-configuration). If the app asks for an update, check the minimum engine version before inserting again.

Reading the label runs no plugins. Installation checks that the ZIP has stayed the same since the initial review. [Try the cartridge](/developers/cartridge/#try-the-cartridge) before distributing it.
