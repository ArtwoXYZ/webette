# Write a visual novel

[Play The Night Line](https://hub.webette.org/assets/game/) up to the first choice. On the platform you can check the departure board or ask Ada where she’s going. You’ll open a newspaper kiosk and give the reader a third option.

## Find the platform

Download the [Visual novel cartridge](https://hub.webette.org/starters/game/). In the latest Webette Nightly, choose **Folder → Insert a cartridge** and open the ZIP. The console shows the `visual-novel` plugin that will run on your computer. If you trust the source of the ZIP, accept the cartridge and create your folder.

Press **Test**, then **Website**. Select **EN** and start a game. Press **M** to open the **Scene map**. Above the diagram you’ll find the current file and line number. Select **Platform nine** to play the scene from the start.

In `index/en/01 Platform nine`, the game reads `01 The ticket.txt` followed by `02 Midnight.txt`. Each line of text takes one click to read. A name in brackets tells you who’s speaking. The last two lines of the second file give you the choices.

## Open the kiosk

Inside `index/en`, make a folder called `09 The kiosk`. Create a text file called `01 Paper.txt` inside it and paste these lines.

```text
@bg quai
@music minuit
@left malo
@sound cloche
[Malo] Have you seen the date on that paper?

It’s tomorrow’s edition. The two of us are on the front page, standing on this very platform.
-> The board
```

Save the file. The map shows the kiosk as an unlinked scene. You can already select it to read it. To let players get there, add this line at the end of `index/en/01 Platform nine/02 Midnight.txt`.

```text
- Buy a paper -> The kiosk
```

Choose **Platform nine** on the map. Play through to the third option and buy a paper. The arrow `-> The board` takes you back to the main story. Destinations use folder names without the numbers. To write your own ending, replace the arrow with `@end Front page`.

Dotted lines on the map lead to scenes you can reach in more than one way. Selecting a shortcut takes you there along that branch. Use **Back** to return to the choice that led there.

## Set the scene

Put pictures, videos and sounds in `_media`. Give each picture or video a distinct name. You can move `malo.webp` to a subfolder and still use `@left malo`. Only the files the game uses are published.

- `@bg quai` shows the station. Try `@bg #203144` for a solid colour or `@bg traversee` for a moving view from the train.
- `@right ada` brings Ada in on the right. `@center malo` places Malo in the middle. `@left -` clears the left side. `@clear` clears the whole cast.
- `@bounce left right` makes both characters jump. `@shake screen` shakes the picture. Put these cues before the line they go with.
- `@sound cloche` rings the bell once. `@music minuit` loops a track. Repeat the track name at the start of the next scene to keep it playing. `@music -` stops it.
- `@full billet | The date on the ticket is tomorrow.` shows the ticket on its own. The text after the bar describes the image. Bring the scenery and characters back on the next line.

## Remember a choice

In `02 The board/01 The letters.txt`, add these three lines just before `@shake screen`.

```text
@if The kiosk
In the picture on the front page, I’m already holding the key.
@endif
```

Go straight to the board from the platform, then try the detour via the kiosk. Only the second route shows the extra line. Select any line in **History** to go back to that point.

## Make the game your own

- Change the title and cover in `index/en/00 Title.txt`. To keep only the English story, remove `index/fr` from your copy.
- In `_templates/assets/theme.css`, `--gold` sets the ticket colour, `--panel` sets the dialogue box colour and `--dialogue` sets the typeface. Edit the credits in `_templates/assets/labels.js`.
- In the game, **Settings** lets you enlarge the text, display it instantly, adjust music and sound effects separately or turn off motion.

Stop **Test** and press **Build**. If a scene is still unlinked or a loop has no way out, webette points to the folder that needs attention. When you [publish the game](/cookbook/publish-a-folder/) the address stays the same throughout the story. The map and guide stay in your project. The browser receives the whole script, including every ending.

Games are saved in the browser, separately for each language and address. Renaming a scene or removing a passage can make an old save unusable.
