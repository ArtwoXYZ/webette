# Cartridge format

A cartridge is a ZIP with the site files at the top level. You should see `webette.config.ts` as soon as you open the archive. The [cartridge lesson](/developers/cartridge/#prepare-the-folder) includes the files to copy.

## Choose a format

| Version | Manifest and contents |
| --- | --- |
| [Format 1](/assets/downloads/my-site.zip) | `"format": 1`. Omit the `plugins` key. Text, pictures, fonts, templates and CSS. |
| [Format 2](/assets/downloads/my-site-plugin.zip) | `"format": 2` and a nonempty `plugins` array with no duplicates. The console lists the plugins and asks for approval once for the whole project on each insertion. |

Format 2 also supports browser scripts under `_templates/assets/` and audio and video files. Both formats allow a guide. Install a [standalone plugin ZIP](/reference/write-a-plugin/#distribute-a-plugin) manually in an existing site.

## Manifest

Save `_starter/manifest.json` as UTF-8. Maximum 4,096 bytes. All fields below are required except `plugins`, which depends on the format. Strings must be nonempty and contain no control characters. [Full example](/developers/cartridge/#describe-the-cartridge).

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

## Site configuration

The console expects the exact output of [starterConfig](https://tangled.org/artwo.xyz/webette/blob/main/packages/app/src/shared/cartridge.ts) for `title`, `lang` and the declared plugins. Windows line endings are fine. Keep the indentation and final newline. The [command with --config](/developers/cartridge/#check-the-configuration) prints this file.

Both formats use `_templates`, publish its assets under `/assets` and disable tag page generation. Format 2 enables the image engine and sets quality to 87 with widths of 360, 880 and 1,280 pixels. It declares each plugin by path. Recipients can then edit their copy.

## Files to include

Along with the configuration, manifest and label, the following files must be present and nonempty.

```text
README.md
_templates/wrapper/wrapper.hbs
_templates/layout/index.hbs
_templates/layout/post.hbs
_templates/layout/not-found.hbs
_templates/layout/access-forbidden.hbs
```

- Both formats accept `.md`, `.txt`, `.webt`, `.hbs`, `.css`, `.woff2`, `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.avif` and `.ico`.
- In format 2, you can also use `.mp4`, `.webm`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a` and `.aac`. Supported SVG files are `_logo/icone.svg`, `_logo/logo.svg` and `_logo/symbole.svg`. Browser scripts must end in `.js`.
- In `_plugins/reading-time` only `reading-time.js`, `README.md`, `LICENSE.txt` and `NOTICE.txt` are allowed. Match the module name to each ID. The engine needs a [plugin README](/developers/plugin/#describe-the-plugin) to load it. Bundle any dependencies into the module before distribution.

## Site guide

In English, the console looks for Markdown files in `_guide/en`, then `_guide`, then `_guide/fr`. In French the languages are reversed. The first folder to supply pages wins.

Number the pages in order. The console considers the first 32 eligible `.md` files with a combined budget of 64 KiB. Give each page a `#` title on the first line and some text below it. Without a title the file name supplies the label. [Guide example](/developers/cartridge/#guide-the-first-edit).

## Rejected ZIP

If the [packaging command](/developers/cartridge/#create-the-zip) reports missing plugin header fields, check `Name`, `Version`, `Author` and `License` in the [plugin README](/developers/plugin/#describe-the-plugin). Keep the four lines together without blank lines. The script catches this before writing a ZIP. A cartridge made with other tools can still open in the console with the plugin missing from the build.

1. Check the top level and [required files](#files-to-include). Keep out `_public`, `_model`, hidden files, symbolic links and dependency folders.
2. Check names. Maximum 96 characters per component, 220 per path, 12 components. Two names differing only in case or the encoding of an accent will clash. Avoid [reserved names](/reference/names-and-addresses/#portable-names).
3. Check the limits of 256 entries including folder records, 16 MiB compressed and 64 MiB uncompressed.
4. Compare the [manifest](#manifest) with the [configuration](#site-configuration). If the console asks for an update, check the minimum engine version before inserting again.

Reading the label runs no plugins. Installation checks that the ZIP has stayed the same since the initial review. [Test the installed site](/developers/cartridge/#test-it-as-a-recipient) before distributing it.
