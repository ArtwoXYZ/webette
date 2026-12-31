# Write a visual novel

[Play The Night Line](https://hub.webette.org/assets/game/) to the first choice. On the platform you can check the departure board or talk to Ada.

You’ll add a third option, buying a paper. That detour will change one line in the next scene.

## Find your way around the script

Download the [Visual novel cartridge](https://hub.webette.org/starters/game/) and [insert the ZIP](/concept/learn-more/#insert-the-zip). It includes the `visual-novel` [plugin](/reference/glossary/#plugin).

The script for this exercise is under `index/en`. Names such as “Platform nine” refer to scenes in this game. You can pick different names for yours.

1. Press **Test → Website**. Choose **EN** and start a game.
2. Press **M** for the **Scene map**. Above the diagram, find the current file path and line number. Select **Platform nine** to restart the scene.
3. In your site folder, open `index/en/01 Platform nine`. The game reads `01 The ticket.txt` and then `02 Midnight.txt`. The last two lines of that second file are the two choices on screen.

<figure class="example">
  <div class="files"><b>en</b><span class="folder">01 Platform nine</span><span class="inside">01 The ticket.txt</span><span class="inside">02 Midnight.txt</span></div>
  <div class="files"><b>en</b><span class="folder new">09 The kiosk</span><span class="inside new">01 Paper.txt</span></div>
  <figcaption>Platform nine spans two files. The new scene, The kiosk, fits in one. Both scene folders belong in the same language folder.</figcaption>
</figure>

In this cartridge, each numbered folder is a scene. File numbers set the reading order **within** the scene. The end of the last file or the player’s choice determines which scene comes next.

## Create the scene

In `index/en`, make a folder called `09 The kiosk`. Create `01 Paper.txt` inside that folder and paste these lines.

```scene
@bg quai
@music minuit
@left malo
@sound cloche
[Malo] Have you seen the date on that paper?

It’s tomorrow’s edition. The two of us are on the front page, standing on this very platform.
-> The board
```

The first four lines set up the scenery, the music, Malo and a bell sound.

Brackets tell you who’s speaking. A line with no name is narration.

The arrow takes the reader to **The board**. Use the folder name without its number.

Save. On the **Scene map**, the kiosk appears as an unlinked scene. You can already select it to read through the scene. The next step is to connect it to the platform.

## Add a third choice

At the end of `index/en/01 Platform nine/02 Midnight.txt`, add this line after the two existing choices.

```scene
- Buy a paper -> The kiosk
```

On the **Scene map**, select **Platform nine**. Play to the choice, buy the paper and check that the board appears after the kiosk. Dotted lines on the map lead to scenes already drawn on another branch.

Each choice starts with `-`. To continue without a choice, use a single arrow such as `-> The board`. To finish a playthrough, replace the final arrow with `@end Front page`.

## Remember the reader’s path

In `index/en/02 The board/01 The letters.txt`, add these lines just before `@shake screen`.

```scene
@if The kiosk
In the picture on the front page, I’m already holding the key.
@endif
```

Start from the platform. Go straight to the board.

Use **Back** or **History** to return to the choice, then take the detour via the kiosk. The new line appears only on the second path.

`@if` checks whether the reader has visited the named scene on the current path.

## Images, sound and motion

Keep your files in `_media`. Give pictures and videos distinct names.

You can move `malo.webp` to a subfolder and still use `@left malo`. Place cues before the line they affect.

| Cue | Effect in this game |
| --- | --- |
| `@bg quai`, `@bg #203144`, `@bg traversee` | Shows the station, a solid color or a video of the journey. |
| `@right ada`, `@center malo` | Places Ada on the right or Malo in the middle. `@left -` clears the left. `@clear` removes everyone. |
| `@bounce left right`, `@shake screen` | Makes the two characters jump or shakes the screen. |
| `@sound cloche` | Plays a sound once. |
| `@music minuit` | Starts a loop. Repeat the same name to keep it playing across scenes. `@music -` stops it. |

To show a picture on its own, write `@full billet | The date on the ticket is tomorrow.` The words after the bar describe the image. Restore the scenery and characters afterwards.

The [plugin README](https://tangled.org/artwo.xyz/webette/blob/main/starters/game/_plugins/visual-novel/README.md) lists more cues.

## Make the game your own

- In `index/en/00 Title.txt`, change the cover and title. The French story is independent. To keep just English, remove `index/fr` from your copy.
- In `_templates/assets/theme.css`, `--gold` sets the ticket color, `--panel` the dialogue panel color and `--dialogue` the typeface. Update credits in `_templates/assets/labels.js`.
- In the game, **Settings** lets readers enlarge text, show lines instantly, set separate sound and music levels or turn off motion.

## Test before publishing

Use **Save**, move to another scene and choose **Load**. Saves stay in the browser, separately for each language and address. Renaming scenes or changing paths can invalidate old saves.

Stop **Test** and press **Build**. The build flags unreachable scenes and loops with no path to an ending. A loop with an exit is fine.

[Publish the game](/cookbook/publish-a-folder/#prepare-a-copy) at the root of your domain. The URL stays the same throughout the story.

The map, guide and source locations stay in your project. The entire script ships in the page, including every ending.
