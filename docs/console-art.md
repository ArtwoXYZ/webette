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
