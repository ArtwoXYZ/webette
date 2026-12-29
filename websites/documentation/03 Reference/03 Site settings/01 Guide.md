# Site settings

Open your site folder and choose **Settings → Site settings**. Save a change, then run **Test** or **Build** to see it. The language of the app has its own setting. Choosing French for the controls leaves your pages in their original language.

## Six groups

- **Site details** holds the title, author, language and public URL. Use a language code such as `en` or `fr-CA`. Leave the URL empty for a local project.
- **Templates** lets you choose layouts for entries and indexes from the layouts in the site. Specific page layouts can still take priority.
- **Build** controls automatic indexes, HTML formatting, asset directory listings and the Apache and Nginx files.
- **Preview** controls the port and whether Test includes drafts. Use `0` to find a free port.
- **Markdown** controls plain text and heading levels. A shift of `1` turns a first-level heading into a second-level heading. The range is −5 to 5.
- **Images** controls format, quality from 1 to 100 and conversion of the default version. Keep your original files in the site folder.

## What changes on disk

The console saves just your choices in `webette.settings.json` at the top of the site folder. A change to the title and preview port might look like this.

```json
{
  "site": { "title": "At the pier" },
  "serve": { "port": 0 }
}
```

These values take priority over the corresponding defaults in the [site configuration](/reference/site-configuration/) and [tool configuration](/reference/tool-configuration/). A command line option such as `--port` takes priority for that one run.

## Revert a choice

Use **Undo last change** to return to the previous settings saved in `.webette/settings.previous.json`. This restores one save. **Use defaults** removes the overrides for the settings you are editing. The original `webette.config.ts` stays intact.

Copy `webette.settings.json` along with your source folder if you want to keep those choices on another computer. Keep the hidden backup and activity logs private.
