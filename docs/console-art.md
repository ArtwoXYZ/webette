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

**Folder → Insert a cartridge…** opens the system file picker. An empty
slot takes up no space when opening a site folder. The label appears
in the menu above Create a site and Eject. The current placeholder
uses a plain border and a short vertical slide. All text is live and
translatable. The picture comes from the chosen ZIP.

| Requested artwork from Artwo | Canvas | States |
| --- | --- | --- |
| `slot.svg` | 320 × 12 | Empty, occupied. Align its lower edge to the label. |
| `cartridge.svg` | 320 × 120 | Loose, seated. Leave the centre clear for text and a picture. |
| `cartridge-label.svg` | 292 × 92 | Frame only. Reserve 96 × 64 on the left for a screenshot, 184 × 64 for text, 292 × 20 below for credits. |
| `insert.svg` | 320 × 132 | Three positions, 20, 10 and 0 pixels above the slot, over 180 ms. |
| `eject.svg` | 320 × 132 | Lift by 8 then 20 pixels, over 140 ms. Finish at the folder menu. |

Use transparent backgrounds and the dark ink of the label. A template can resize with
the screen. Keep the name, description, author and licence out of the
drawing. The inserted and empty states must work as stills. With reduced
motion the label changes immediately. These files are an art brief,
not dependencies for the current build.
