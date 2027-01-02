# The Night Line

Ada has a ticket for tomorrow. The last train left forty years ago.

[Play the story](https://hub.webette.org/assets/game/) in English or French.
One address covers all eight paths. The player runs in a browser with
JavaScript enabled. Saves stay in that browser, separately for each language.
A click, Space or → finishes the current line, then advances the story.
Use ↑ and ↓ to choose, Enter to confirm and ← to undo. **History** lets you
return to any line you've read. **Settings** includes instant text, larger
type, separate sound and music levels and a switch for motion.

## Give Ada another choice

Open this folder in Webette Nightly, press **Test** and open **Website**.
Pick **EN**. Open **Scene map** (M) to see the choices. Select a scene
to play it. During play the map also shows the current file and line.
The dotted links lead to scenes that already appear elsewhere in the tree.

1. Make a folder called `09 The kiosk` inside `index/en`.
2. In it, create `01 Paper.txt` with these four lines.

   ```text
   @bg quai
   @sound cloche
   The papers are here. The date on the front page is tomorrow’s.
   -> The board
   ```

3. At the end of `index/en/01 Platform nine/02 Midnight.txt` add a third choice.

   ```text
   - Buy a paper -> The kiosk
   ```

4. Save both files. Press **M** and select **The kiosk**. Go back one
   line to try the other choices. This edit only changes the English story.

## Write your own story

- One scene per numbered folder. Split a long scene across several
  numbered `.txt` files. Only the last file needs choices, an arrow or an ending.
- Keep the folders under `index/en` or `index/fr` for the languages
  you want to offer. You can remove one version entirely. Edit `00 Title.txt`
  for the title screen. For just one story, the scene folders and title file
  can also go directly in `index`. Then the site language sets the controls.
- Organise your art, films, music and sound effects inside `_media`. Call them
  by name, without their extension. Only the files the story calls are copied.
- Change colours, type and character height in `_templates/assets/theme.css`.
  The controls and credits are in `_templates/assets/labels.js`.
- Follow **Settings → Site guide** in the console, or read the
  [script reference](_plugins/visual-novel/README.md) for all cues.

## Publish

The story lives on the home page. With `index/draft.webt`, **Test**
marks the whole story as a draft on the title screen. Remove the file
when the game is ready to build. Individual scenes are blocks.

Stop **Test** and press **Build**. The map can show unfinished paths
while you write. A public build checks that every scene can be reached
and has a way to an ending. A loop with an exit is fine.

Publish the site at the root of a web host with webette. The story is in
the home page, including every ending. The map, source locations, site
guide and plugins stay in your project. Never put secrets in a story.
Renaming scenes or changing paths can invalidate old saves.

## Credits

The webette project by Romain “Artwo” Rouault. The templates, reader and
plugin use [Apache 2.0](_starter/LICENSE.txt). The story, guide, original
illustrations, animated crossing and audio use [CC BY 4.0](_starter/CC-BY-4.0.txt).
Credit *The Night Line* by webette and indicate any changes when reusing them.
The music and sound effects were made for this game with Sound.

[Fraunces](_templates/assets/OFL-Fraunces.txt) and
[DM Sans](_templates/assets/OFL-DM-Sans.txt) use the SIL Open Font License 1.1.
