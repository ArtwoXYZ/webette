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

## Starter cartridges

**Folder → Insert a cartridge…** opens the system file picker. An empty
slot takes up no space when opening a site folder. The label appears
inside the LCD, above Create a site and Eject. The current placeholder
uses a plain border and a short vertical slide. All text is live and
translatable. The picture comes from the chosen ZIP.

| Requested artwork from Artwo | Canvas | States |
| --- | --- | --- |
| `slot.svg` | 320 × 12 | Empty, occupied. Align its lower edge to the label. |
| `cartridge.svg` | 320 × 120 | Loose, seated. Leave the centre clear for text and a picture. |
| `cartridge-label.svg` | 292 × 92 | Frame only. Reserve 96 × 64 on the left for a screenshot, 184 × 64 for text, 292 × 20 below for credits. |
| `insert.svg` | 320 × 132 | Three positions, 20, 10 and 0 pixels above the slot, over 180 ms. |
| `eject.svg` | 320 × 132 | Lift by 8 then 20 pixels, over 140 ms. Finish at the folder menu. |

Use transparent backgrounds and LCD ink. A template can resize with
the screen. Keep the name, description, author and licence out of the
drawing. The inserted and empty states must work as stills. With reduced
motion the label changes immediately. These files are an art brief,
not dependencies for the current build.
