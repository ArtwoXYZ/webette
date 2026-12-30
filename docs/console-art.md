# Console artwork

The console keeps Artwo’s original shell, fonts and LCD. The current build
uses only the existing SVGs and the names of the reactions in the selected
language. No new drawing is needed to use it. These are the remaining art
directions for Artwo, if new poses are wanted.

| Moment | Signal | Current artwork | Suggested asset and states |
| --- | --- | --- | --- |
| First opening | No site | Two sparks around Folder | `bebette-point.svg`, looking towards Folder, pointing, resting |
| First complete render | First saved model | All three poses, wand lit | `bebette-first.svg`, wand up, sparkle, rest |
| Page added | New entry path | Writing | `bebette-new.svg`, page appears, pen lands |
| Page removed | Entry path gone | Reading | `bebette-removed.svg`, page turns |
| Failure | Build or rebuild error | Reading, still | `bebette-error.svg`, eyes up, fallen wand |
| Warning | Completed with warnings | Reading | `bebette-warning.svg`, book raised |
| Large build | At least 100 entries | Wand | `bebette-done.svg`, wand down, salute |

Keep each state within a 128 × 112 transparent frame, anchored at the
feet. Use one colour, with an optional separate effect in the same frame.
The poses share the lower third of the LCD. The current cue lasts 2.6
seconds without waiting for input. A still frame must explain each reaction
when motion is reduced. The two-beat blink follows the 134 BPM loop.

## Sound

Artwo wrote the theme. The console plays the four parts of the
[score](../packages/app/src/web/score.ts) at 134 BPM. The lead opens alone.
Bass and pluck enter at bar five and quiet chords at bar nine. Keep the
staggered releases at the end of bar 25. One loop lasts about 44.78 seconds.

**Settings → Music** also offers Artwo’s stereo recording
[webette digital](../packages/app/src/web/assets/webette-digital.mp3).
Load it only on request. The recording contains three passes. After its
quiet opening, the second and third passes repeat with a short crossfade
at the join. Keep the recording quieter than its master so switching
between versions leaves the clicks and confirmation sounds audible.

**No music** keeps the button sounds. **Mute** silences everything.
Store these preferences in the local app profile.

## Pause menus

The casing and LCD stay visible behind a dark, lightly grained surface.
The three slashes in the heading pick up the progress bar. Use the wand
for folders, the book for settings and the pen for completed work. The
art disappears first when the window is too small to keep the controls
legible. The title and return action stay in view while the list scrolls.

The cursor follows the pointer or the arrow keys. Escape returns to the
parent page and restores the selection. On the first page it returns
focus to the console. Reduced motion keeps the cursor and the selected
row still.

The case is drawn at quarter size behind the menu and enlarged again
after a one-pixel blur. Text and controls stay at the window's resolution.
Keep the LCD in the same position when entering and leaving the menu.
With reduced transparency the backdrop is solid.

## Starter cartridges

**Folder → Insert a cartridge…** opens the system file picker. The chosen
ZIP supplies the home page picture, name, description, author and licence.
Keep the lettering live. The label fills its frame from the top centre.
See [the starter format](starters.md) for the preferred size.

The [shell](../packages/app/src/web/assets/cartridge/shell.svg) measures
320 × 304 inside a [socket](../packages/app/src/web/assets/cartridge/socket.svg)
of 360 × 396. Press the shell, use **Insert**, or push it down. Releasing
before halfway lets it slide back. Both catches ride against the case until
the last 12 units of travel. They snap into the notches as the shoulders
reach the socket. Keep the dark guides visible behind them.

The console plays the plastic click at the stop. A quarter of a second
later the green light, confirmation and folder name appear together.
**Eject** releases the catches, lifts the shell and returns to the folder
menu. Reduced motion keeps the two states still. **Mute** leaves the
visual cues intact. Run `bun run package:hub` to copy the artwork and
styles into the standalone catalogue.
