# Write your own adventure

Each folder in `Scenes` is a room in the story. Players move between
rooms through ordinary links. The whole game works with JavaScript off.

1. Add a folder called `09 The signal box` to `Scenes`.
2. Save this in a file called `01 Story.md` inside your new folder.

   ```md
   A warm coat hangs on the back of the door.

   - [Return to the platform](entry: Platform nine)
   ```

3. Open `Scenes/01 Platform nine/01 Story.md`. Add one choice on a new
   line at the end of the list.

   ```md
   - [Try the signal box](entry: The signal box)
   ```

4. **Test** the site and follow your new choice. Use the back button to
   try the other paths. Check the activity log for unresolved links.

The opening scene is linked from `index`. The three endings in this
example each link back to the start. Use the scene list at `/scenes/`
to proofread the game without playing it all the way through.

## Make it yours

Change the site title and language in **Settings → Site**. Use **Test** to
see your changes in the browser. Save a file and the preview refreshes.
Stop the preview, then use **Build** to write the site into `_public`.
Upload the pages and assets to the root of your web host. Leave `_model/`,
`.htaccess` and `nginx.conf` on your computer. Keep
the original site folder on your computer for your next edit.

Leave `_templates` and `webette.config.ts` in place. The former contains
the layouts and the latter tells webette how to use them. This README
and the cartridge label in `_starter` stay out of the published site.

## Credits

The webette project by Romain “Artwo” Rouault. Templates and styles
are under Apache 2.0. The sample text and documentation are under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See `_starter`
for licenses and notices. Your own writing and images remain yours.

Drafting Mono is included under the SIL Open Font License 1.1.
