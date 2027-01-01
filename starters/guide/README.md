# Start a handbook

The two numbered folders are chapters. Inside each is one folder per
lesson. The table of contents follows this order automatically.

1. Open `01 The first copy` and add a folder called `04 Extra ideas`.
2. Save your lesson inside it as `01 Lesson.md`. The folder name is the
   page title. Use `##` for sections inside it.
3. Put a short summary in `description.webt`. Click **Test** and find the
   lesson in the table of contents.

To start a new chapter, create another numbered folder beside these two
and put at least one lesson folder in it. Edit `index` for the introduction.
When you rename or remove a lesson, check any links you wrote to it.

Type a word from a lesson in **Search lessons**. The links take you to
the section where the word appears. The theme shares lesson titles,
summaries, text, tags and media names in `webette.json`. To keep just the
table of contents, turn off **Share site data for search and filters**
in **Settings → Site**, then build again.

## Make it yours

Change the site title and language in **Settings → Site**. Use **Test** to
see your changes in the browser. Save a file and the preview refreshes.
Stop the preview, then use **Build** to write the site into `_public`.
Check the files there. Choose **Publish → Publish via SFTP…**, then
**Check changes**. Review the list before you confirm. You can also use
your host’s own tool to upload everything inside `_public`. Keep the
original site folder on your computer for your next edit.

Leave `_templates` and `webette.config.ts` in place. The former contains
the layouts and the latter tells webette how to use them. This README
and the cartridge label in `_starter` stay out of the published site.

## Credits

The webette project by Romain “Artwo” Rouault. Templates and styles
are under Apache 2.0. The sample text and documentation are under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See `_starter`
for licenses and notices. Your own writing and images remain yours.

Drafting Mono is included under the SIL Open Font License 1.1.
