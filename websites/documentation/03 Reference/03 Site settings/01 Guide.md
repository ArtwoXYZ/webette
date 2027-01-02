# Site settings

Open your site. In the [webette console](/reference/glossary/#console) choose **Settings → Site settings**. After each change, press **Save** and start **Test** or **Build** again.

## Title and address

**Site details** covers the whole site.

- **Title** names the site. Your [theme](/reference/glossary/#theme) may display it in the header, browser tab or both. To rename just one entry, use [name.webt](/features/names-and-descriptions/#change-the-title).
- **Author** names the person behind the site. The theme might include that name in the footer.
- **Language** identifies the language of your content, such as `en` or `en-GB`. Your words stay as written. To change the language of webette’s menus, choose **Settings → Language**.
- **Website URL** can stay empty while you work locally. When you publish, supply the [full public address](/features/sitemap-and-server-settings/#public-address).

## Search and filters

In the **Portfolio** cartridge, you can find a project by typing the name of a photo. The theme looks up the photo’s name and the project’s address in a file webette creates for it, `webette.json`.

To add this file to your site, check **Share site data for search and filters** under **Site details**. Your theme provides the search box or filters. The **Guide** and **Portfolio** cartridges are already set up to use this file.

**Once the site is online, anyone can read this file.** It includes the titles, descriptions, addresses, tags and dates of listed entries, media names and [passages selected by the theme](/reference/model-and-history/#the-public-model). It leaves out drafts and [unlisted entries](/features/draft-ignore-and-unlisted/#share-a-page-by-address).

To see what you’re sharing, press **Build**, then **Open folder**. Open `webette.json` in a text editor.

To stop sharing, clear the checkbox, save, build and publish again. If you upload by hand, remember to remove the old `webette.json` on your host too.

## Preview

Under **Preview**, choose a port from 1 to 65,535 or use `0` to find a free one automatically.

**Show drafts in previews** controls whether [unfinished pages](/features/draft-ignore-and-unlisted/#keep-a-draft) appear in **Test**. **Build** still leaves them out.

## Page layout

- **Templates** selects layouts for entries and collections. A [more specific template rule](/reference/template-context/#layout-selection) can still apply.
- **Build** controls automatic indexes, HTML formatting, asset directory listings and [files for Apache and Nginx](/features/sitemap-and-server-settings/#server-files).
- **Markdown** controls how to read `.txt` and shift heading levels from −5 to 5. With a shift of `1`, `#` produces a level 2 heading.
- **Images** sets the format, quality from 1 to 100 and conversion of the default version. [See media settings](/reference/media-settings/#images).

**Hide asset directory listings** puts a page in the media folders. On a server that serves `index.html`, opening `/assets/images/` shows that page in place of a list of photos. Anyone with a photo’s address can still open it.

## Where are my choices saved?

The app saves your choices in `webette.settings.json` next to `webette.config.ts`. A title and port change might produce this file.

```json
{
  "site": { "title": "My seedlings" },
  "serve": { "port": 0 }
}
```

These values take priority over the same fields in the site and tool configuration files. A [CLI flag](/reference/command-line/#start-a-preview) takes priority for a single command.

**Moving to another computer?** Take `webette.settings.json` with your sources. You’ll keep “My seedlings” and automatic port selection.

**Sharing a cartridge?** Choose which settings to pass on. To keep the title “My seedlings”, set `site.title` in `webette.config.ts` and `title` in the [manifest](/developers/cartridge/#describe-the-cartridge) to that value. Then remove `webette.settings.json` from the copy you share. The recipient can choose their own port.

## Undo a change

**Undo last change** restores the whole `webette.settings.json` file as it was just before the latest save. For example, save a new title, then save a new port. Undo once to restore the previous port and keep the new title.

There’s one backup, `.webette/settings.previous.json`. Undo a second time and the new port comes back.

**Use defaults** clears your choices for the current group only. Both actions leave `webette.config.ts` intact.
