# Site settings

Open your site. In the [console](/reference/glossary/#console) choose **Settings → Site settings**. After each change, press **Save** and start **Test** or **Build** again.

## Title and address

In **Site details**, edit **Title**, **Author**, **Language** or **Website URL**. In [My site](/concept/start/#open-the-sample-cartridge), change the title to “My seedlings”. You’ll see that name in the header and in the browser tab.

`en` or `en-GB` identifies the language of the content. The console buttons and the words on the pages stay as they are. Leave the address blank for local work. For publication, supply a [full public address](/features/sitemap-and-server-settings/#public-address).

## Preview

Under **Preview**, choose a port from 1 to 65,535 or use `0` to find a free one automatically.

**Show drafts in previews** controls whether [unfinished pages](/features/draft-ignore-and-unlisted/#keep-a-draft) appear in **Test**. A normal build still leaves them out.

## Page layout

- **Templates** selects layouts for entries and collections. A [more specific template rule](/reference/template-context/#layout-selection) can still apply.
- **Build** controls automatic indexes, HTML formatting, asset directory listings and [files for Apache and Nginx](/features/sitemap-and-server-settings/#server-files).
- **Markdown** controls how to read `.txt` and shift heading levels from −5 to 5. With a shift of `1`, `#` produces a level 2 heading.
- **Images** sets the format, quality from 1 to 100 and conversion of the default version. [See media settings](/reference/media-settings/#images).

## Where are my choices saved?

The console saves your choices in `webette.settings.json` next to `webette.config.ts`. A title and port change might produce this file.

```json
{
  "site": { "title": "My seedlings" },
  "serve": { "port": 0 }
}
```

These values take priority over the same fields in the site and tool configuration files. A [CLI flag](/reference/command-line/#start-a-preview) takes priority for a single command.

Take `webette.settings.json` with your source folder to keep your choices elsewhere.

## Undo a change

**Undo last change** restores the last save available in `.webette/settings.previous.json`. **Use defaults** removes your choices for the current group. Both actions leave `webette.config.ts` intact.
